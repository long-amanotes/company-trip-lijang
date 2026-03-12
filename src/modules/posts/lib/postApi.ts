import i18n from "@/i18n";
import {
  resolveInitialRichTextDocument,
  serializeRichTextBundle,
} from "@/lib/rich-text";
import { extractAnnouncementMentions } from "@/modules/posts/lib/announcement-utils";
import { supabaseClient } from "@/utility/supabase-client";
import type {
  AnnouncementMentionDirectoryEntry,
  AnnouncementTeamRow,
  FeedPost,
  PostCommentItem,
  PostFormValues
} from "@/modules/posts/types/post.types";
import { mapPostRecord, sortFeedPosts, sortPinnedAnnouncements } from "@/modules/posts/lib/postMappers";
import type { AppRole } from "@/types/app";

const MODERN_POST_SELECT = `
  id,
  author_id,
  post_type,
  title,
  content,
  content_rich_text,
  content_format,
  announcement_severity,
  visibility,
  is_pinned,
  pin_priority,
  mentions,
  public_preview_enabled,
  status,
  published_at,
  created_at,
  updated_at,
  legacy_announcement_id,
  profiles!posts_author_id_fkey (
    id,
    display_name,
    avatar_url,
    email
  ),
  post_media (
    id,
    post_id,
    media_type,
    media_url,
    thumbnail_url,
    sort_order,
    created_at
  ),
  post_comments(count),
  post_reactions(count)
`;

const LEGACY_POST_SELECT = `
  id,
  author_id,
  post_type,
  title,
  content,
  content_rich_text,
  visibility,
  is_pinned,
  pin_priority,
  mentions,
  status,
  published_at,
  created_at,
  updated_at,
  legacy_announcement_id,
  profiles!posts_author_id_fkey (
    id,
    display_name,
    avatar_url,
    email
  ),
  post_media (
    id,
    post_id,
    media_type,
    media_url,
    thumbnail_url,
    sort_order,
    created_at
  ),
  post_comments(count),
  post_reactions(count)
`;

type ViewerContext = {
  role: AppRole;
  userId: string | null;
};

type SchemaCompatibilityError = {
  code?: string | null;
  details?: string | null;
  hint?: string | null;
  message?: string | null;
};

type PostSchemaMode = "legacy" | "modern";
type SchemaSupportState = "supported" | "unsupported";
type AnnouncementMentionSchemaMode = "legacy" | "modern" | "unsupported";

const POST_SCHEMA_MODE_CACHE_KEY = "lijiang:posts-schema-mode";
const ANNOUNCEMENT_TEAMS_SUPPORT_CACHE_KEY = "lijiang:announcement-teams-support";
const ANNOUNCEMENT_MENTION_SCHEMA_MODE_CACHE_KEY = "lijiang:announcement-mentions-schema-mode";

function readSessionCache(key: string) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSessionCache(key: string, value: string | null) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    if (value === null) {
      window.sessionStorage.removeItem(key);
      return;
    }

    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage access failures in restricted environments.
  }
}

function readPostSchemaModeCache(): PostSchemaMode | null {
  const value = readSessionCache(POST_SCHEMA_MODE_CACHE_KEY);
  return value === "legacy" || value === "modern" ? value : null;
}

function setCachedPostSchemaMode(mode: PostSchemaMode) {
  cachedPostSchemaMode = mode;
  writeSessionCache(POST_SCHEMA_MODE_CACHE_KEY, mode);
}

function readSchemaSupportCache(key: string): SchemaSupportState | null {
  const value = readSessionCache(key);
  return value === "supported" || value === "unsupported" ? value : null;
}

function setSchemaSupportCache(key: string, value: SchemaSupportState) {
  writeSessionCache(key, value);
}

let cachedPostSchemaMode: PostSchemaMode | null = readPostSchemaModeCache();
let cachedAnnouncementTeamsSupport: SchemaSupportState | null = readSchemaSupportCache(ANNOUNCEMENT_TEAMS_SUPPORT_CACHE_KEY);
let cachedAnnouncementMentionSchemaMode: AnnouncementMentionSchemaMode | null = (() => {
  const value = readSessionCache(ANNOUNCEMENT_MENTION_SCHEMA_MODE_CACHE_KEY);
  return value === "legacy" || value === "modern" || value === "unsupported" ? value : null;
})();

async function getRequiredUserId() {
  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !userData.user) {
    throw userError ?? new Error("No authenticated user found.");
  }

  return userData.user.id;
}

function isLegacyPostsSchemaError(error: SchemaCompatibilityError | null | undefined) {
  const message = error?.message?.toLowerCase() ?? "";
  return (
    error?.code === "42703" &&
    (message.includes("posts.content_format") ||
      message.includes("posts.announcement_severity") ||
      message.includes("posts.public_preview_enabled") ||
      message.includes("posts.content_rich_text"))
  );
}

function isLegacyAnnouncementMentionsSchemaError(error: SchemaCompatibilityError | null | undefined) {
  const message = error?.message?.toLowerCase() ?? "";
  return (
    error?.code === "42703" &&
    (message.includes("announcement_mentions.slack_user_id") ||
      message.includes("announcement_mentions.slack_subteam_id") ||
      message.includes("announcement_mentions.slack_channel_id"))
  );
}

function isMissingSchemaObjectError(
  error: SchemaCompatibilityError | null | undefined,
  identifiers: string[]
) {
  const code = error?.code ?? "";
  if (!["42P01", "42703", "PGRST200", "PGRST201", "PGRST202", "PGRST204", "PGRST205"].includes(code)) {
    return false;
  }

  const haystack = `${error?.message ?? ""} ${error?.details ?? ""} ${error?.hint ?? ""}`.toLowerCase();
  return identifiers.some((identifier) => haystack.includes(identifier.toLowerCase()));
}

function stripUnsupportedPostFields<T extends Record<string, unknown>>(payload: T) {
  const legacyPayload = { ...payload } as Record<string, unknown>;
  delete legacyPayload.content_format;
  delete legacyPayload.announcement_severity;
  delete legacyPayload.public_preview_enabled;
  delete legacyPayload.content_rich_text;
  return legacyPayload;
}

function setCachedAnnouncementMentionSchemaMode(mode: AnnouncementMentionSchemaMode) {
  cachedAnnouncementMentionSchemaMode = mode;
  writeSessionCache(ANNOUNCEMENT_MENTION_SCHEMA_MODE_CACHE_KEY, mode);
}

function getPostSelect(mode: PostSchemaMode) {
  return mode === "modern" ? MODERN_POST_SELECT : LEGACY_POST_SELECT;
}

async function runPostQuery(
  executor: (selectClause: string) => Promise<{
    data: unknown;
    error: SchemaCompatibilityError | null;
  }>
) {
  const modes: PostSchemaMode[] =
    cachedPostSchemaMode === "legacy" ? ["legacy"] : cachedPostSchemaMode === "modern" ? ["modern"] : ["modern", "legacy"];

  let lastError: SchemaCompatibilityError | null = null;

  for (const mode of modes) {
    const result = await executor(getPostSelect(mode));

    if (!result.error) {
      setCachedPostSchemaMode(mode);
      return result.data;
    }

    if (mode === "modern" && isLegacyPostsSchemaError(result.error)) {
      setCachedPostSchemaMode("legacy");
      lastError = result.error;
      continue;
    }

    throw result.error;
  }

  throw lastError ?? new Error("Unable to load posts.");
}

async function runPostMutation(
  modernPayload: Record<string, unknown>,
  executor: (
    payload: Record<string, unknown>,
    selectClause: string
  ) => Promise<{
    data: unknown;
    error: SchemaCompatibilityError | null;
  }>
) {
  const modes: PostSchemaMode[] =
    cachedPostSchemaMode === "legacy" ? ["legacy"] : cachedPostSchemaMode === "modern" ? ["modern"] : ["modern", "legacy"];

  let lastError: SchemaCompatibilityError | null = null;

  for (const mode of modes) {
    const payload = mode === "modern" ? modernPayload : stripUnsupportedPostFields(modernPayload);
    const result = await executor(payload, getPostSelect(mode));

    if (!result.error) {
      setCachedPostSchemaMode(mode);
      return result.data;
    }

    if (mode === "modern" && isLegacyPostsSchemaError(result.error)) {
      setCachedPostSchemaMode("legacy");
      lastError = result.error;
      continue;
    }

    throw result.error;
  }

  throw lastError ?? new Error("Unable to save post.");
}

function toStoragePath(mediaUrl: string) {
  const marker = "/post-media/";
  const pathname = new URL(mediaUrl).pathname;
  const markerIndex = pathname.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  return decodeURIComponent(pathname.slice(markerIndex + marker.length));
}

async function getViewerContext(): Promise<ViewerContext> {
  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError) {
    throw userError;
  }

  const userId = userData.user?.id ?? null;
  if (!userId) {
    return {
      role: "user",
      userId: null
    };
  }

  const { data: roleRow } = await supabaseClient
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  return {
    role: ((roleRow as { role?: AppRole } | null)?.role ?? "user") as AppRole,
    userId
  };
}

async function applyViewerLikes(posts: FeedPost[], userId: string | null) {
  if (!userId || posts.length === 0) {
    return posts;
  }

  // Supabase generated typings in this repo lag behind the current feed tables, so
  // reaction queries are narrowed locally instead of weakening the whole module.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postReactionsTable = supabaseClient.from("post_reactions") as any;
  const { data, error } = await postReactionsTable
    .select("post_id")
    .eq("user_id", userId)
    .eq("reaction_type", "like")
    .in(
      "post_id",
      posts.map((post) => post.id)
    );

  if (error) {
    throw error;
  }

  const likedPostIds = new Set(((data ?? []) as Array<{ post_id: string }>).map((row) => row.post_id));
  return posts.map((post) => ({
    ...post,
    viewerHasLiked: likedPostIds.has(post.id)
  }));
}

type RawPostRecord = Parameters<typeof mapPostRecord>[0];
type RawAnnouncementTeamRecord = {
  id: string;
  slug: string;
  handle: string;
  name: string;
  kind: string;
  org_chart_name?: string | null;
  canonical_email?: string | null;
  slack_alias?: string | null;
  summary?: string | null;
  org_chart_url?: string | null;
  is_active?: boolean | null;
  created_at: string;
  updated_at: string;
  team_memberships?: Array<{
    profiles?: {
      id?: string;
      display_name?: string | null;
      avatar_url?: string | null;
      email?: string | null;
    } | null;
  }> | null;
};

type RawAnnouncementMentionRecord = {
  id: string;
  handle: string;
  label: string | null;
  entity_type: "person" | "team";
  team_id: string | null;
  profile_id: string | null;
  slack_user_id?: string | null;
  slack_subteam_id?: string | null;
  slack_channel_id?: string | null;
  title?: string | null;
  summary?: string | null;
  canonical_email?: string | null;
  org_chart_url?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
  created_at: string;
  updated_at: string;
  profiles?: {
    id?: string;
    display_name?: string | null;
    avatar_url?: string | null;
    email?: string | null;
  } | null;
  teams?: RawAnnouncementTeamRecord | null;
};

function normalizeMentionHandle(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function mapAnnouncementTeamRecord(record: RawAnnouncementTeamRecord): AnnouncementTeamRow {
  return {
    id: record.id,
    slug: record.slug,
    handle: record.handle,
    name: record.name,
    kind: record.kind,
    orgChartName: record.org_chart_name ?? null,
    canonicalEmail: record.canonical_email ?? null,
    slackAlias: record.slack_alias ?? null,
    summary: record.summary ?? null,
    orgChartUrl: record.org_chart_url ?? null,
    isActive: record.is_active ?? true,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
    members: (record.team_memberships ?? [])
      .map((membership) => membership.profiles)
      .filter((profile): profile is NonNullable<typeof profile> => Boolean(profile))
      .map((profile) => ({
        id: profile.id ?? "",
        name: profile.display_name || "Amanotes Team",
        avatarUrl: profile.avatar_url ?? null,
        email: profile.email ?? null
      }))
  };
}

function mapAnnouncementMentionRecord(record: RawAnnouncementMentionRecord): AnnouncementMentionDirectoryEntry {
  return {
    id: record.id,
    handle: record.handle,
    label: record.label?.trim() || `@${record.handle}`,
    entityType: record.entity_type,
    teamId: record.team_id,
    profileId: record.profile_id,
    slackUserId: record.slack_user_id ?? null,
    slackSubteamId: record.slack_subteam_id ?? null,
    slackChannelId: record.slack_channel_id ?? null,
    title: record.title ?? null,
    summary: record.summary ?? null,
    canonicalEmail: record.canonical_email ?? null,
    orgChartUrl: record.org_chart_url ?? null,
    sortOrder: record.sort_order ?? 0,
    isActive: record.is_active ?? true,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
    profile: record.profiles
      ? {
          id: record.profiles.id ?? "",
          name: record.profiles.display_name || "Amanotes Team",
          avatarUrl: record.profiles.avatar_url ?? null,
          email: record.profiles.email ?? null
        }
      : null,
    team: record.teams ? mapAnnouncementTeamRecord(record.teams) : null
  };
}

const MODERN_ANNOUNCEMENT_MENTION_SELECT = `
  id,
  handle,
  label,
  entity_type,
  team_id,
  profile_id,
  slack_user_id,
  slack_subteam_id,
  slack_channel_id,
  title,
  summary,
  canonical_email,
  org_chart_url,
  sort_order,
  is_active,
  created_at,
  updated_at,
  profiles:profiles!announcement_mentions_profile_id_fkey (
    id,
    display_name,
    avatar_url,
    email
  ),
  teams:teams!announcement_mentions_team_id_fkey (
    id,
    slug,
    handle,
    name,
    kind,
    org_chart_name,
    canonical_email,
    slack_alias,
    summary,
    org_chart_url,
    is_active,
    created_at,
    updated_at
  )
`;

const LEGACY_ANNOUNCEMENT_MENTION_SELECT = `
  id,
  handle,
  label,
  entity_type,
  team_id,
  profile_id,
  title,
  summary,
  canonical_email,
  org_chart_url,
  sort_order,
  is_active,
  created_at,
  updated_at,
  profiles:profiles!announcement_mentions_profile_id_fkey (
    id,
    display_name,
    avatar_url,
    email
  ),
  teams:teams!announcement_mentions_team_id_fkey (
    id,
    slug,
    handle,
    name,
    kind,
    org_chart_name,
    canonical_email,
    slack_alias,
    summary,
    org_chart_url,
    is_active,
    created_at,
    updated_at
  )
`;

const MODERN_ANNOUNCEMENT_MENTION_UNIQUENESS_SELECT = "id, handle, slack_user_id, slack_subteam_id, slack_channel_id";
const LEGACY_ANNOUNCEMENT_MENTION_UNIQUENESS_SELECT = "id, handle";

function getAnnouncementMentionSelect(mode: Exclude<AnnouncementMentionSchemaMode, "unsupported">) {
  return mode === "modern" ? MODERN_ANNOUNCEMENT_MENTION_SELECT : LEGACY_ANNOUNCEMENT_MENTION_SELECT;
}

function getAnnouncementMentionUniquenessSelect(mode: Exclude<AnnouncementMentionSchemaMode, "unsupported">) {
  return mode === "modern" ? MODERN_ANNOUNCEMENT_MENTION_UNIQUENESS_SELECT : LEGACY_ANNOUNCEMENT_MENTION_UNIQUENESS_SELECT;
}

function stripUnsupportedAnnouncementMentionFields<T extends Record<string, unknown>>(payload: T) {
  const legacyPayload = { ...payload } as Record<string, unknown>;
  delete legacyPayload.slack_user_id;
  delete legacyPayload.slack_subteam_id;
  delete legacyPayload.slack_channel_id;
  return legacyPayload;
}

async function runAnnouncementMentionQuery(
  executor: (selectClause: string) => Promise<{
    data: unknown;
    error: SchemaCompatibilityError | null;
  }>
) {
  if (cachedAnnouncementMentionSchemaMode === "unsupported") {
    return [];
  }

  const modes: Array<Exclude<AnnouncementMentionSchemaMode, "unsupported">> =
    cachedAnnouncementMentionSchemaMode === "legacy"
      ? ["legacy"]
      : cachedAnnouncementMentionSchemaMode === "modern"
        ? ["modern"]
        : ["modern", "legacy"];

  let lastError: SchemaCompatibilityError | null = null;

  for (const mode of modes) {
    const result = await executor(getAnnouncementMentionSelect(mode));

    if (!result.error) {
      setCachedAnnouncementMentionSchemaMode(mode);
      return result.data;
    }

    if (mode === "modern" && isLegacyAnnouncementMentionsSchemaError(result.error)) {
      setCachedAnnouncementMentionSchemaMode("legacy");
      lastError = result.error;
      continue;
    }

    if (
      isMissingSchemaObjectError(result.error, [
        "announcement_mentions",
        "teams",
        "profiles",
        "entity_type",
        "team_id",
        "profile_id",
        "sort_order",
        "canonical_email",
        "org_chart_url",
        "is_active"
      ])
    ) {
      setCachedAnnouncementMentionSchemaMode("unsupported");
      return [];
    }

    throw result.error;
  }

  throw lastError ?? new Error("Unable to load mention aliases.");
}

async function runAnnouncementMentionMutation<T>(
  modernPayload: Record<string, unknown>,
  executor: (
    payload: Record<string, unknown>,
    selectClause: string
  ) => Promise<{
    data: T | null;
    error: SchemaCompatibilityError | null;
  }>
) {
  const modes: Array<Exclude<AnnouncementMentionSchemaMode, "unsupported">> =
    cachedAnnouncementMentionSchemaMode === "legacy"
      ? ["legacy"]
      : cachedAnnouncementMentionSchemaMode === "modern"
        ? ["modern"]
        : ["modern", "legacy"];

  let lastError: SchemaCompatibilityError | null = null;

  for (const mode of modes) {
    const payload = mode === "modern" ? modernPayload : stripUnsupportedAnnouncementMentionFields(modernPayload);
    const result = await executor(payload, getAnnouncementMentionSelect(mode));

    if (!result.error) {
      setCachedAnnouncementMentionSchemaMode(mode);
      return result.data;
    }

    if (mode === "modern" && isLegacyAnnouncementMentionsSchemaError(result.error)) {
      setCachedAnnouncementMentionSchemaMode("legacy");
      lastError = result.error;
      continue;
    }

    throw result.error;
  }

  throw lastError ?? new Error("Unable to save mention alias.");
}

function normalizeSlackIdentifier(value: string | null | undefined) {
  return value?.trim().toUpperCase() || null;
}

function normalizeSlackUserId(value: string | null | undefined) {
  const normalized = value?.trim() ?? "";
  const tokenMatch = normalized.match(/^<@([A-Z0-9]+)(?:\|[^>]+)?>$/i);
  return normalizeSlackIdentifier(tokenMatch?.[1] ?? normalized);
}

function normalizeSlackSubteamId(value: string | null | undefined) {
  const normalized = value?.trim() ?? "";
  const tokenMatch = normalized.match(/^<!subteam\^([A-Z0-9]+)(?:\|[^>]+)?>$/i);
  return normalizeSlackIdentifier(tokenMatch?.[1] ?? normalized);
}

function normalizeSlackChannelId(value: string | null | undefined) {
  const normalized = value?.trim() ?? "";
  const tokenMatch = normalized.match(/^<#([A-Z0-9]+)(?:\|[^>]+)?>$/i);
  return normalizeSlackIdentifier(tokenMatch?.[1] ?? normalized);
}

type AnnouncementMentionUniquenessRow = {
  handle: string | null;
  id: string;
  slack_channel_id?: string | null;
  slack_subteam_id?: string | null;
  slack_user_id?: string | null;
};

async function fetchAnnouncementMentionUniquenessRows() {
  if (cachedAnnouncementMentionSchemaMode === "unsupported") {
    return [] as AnnouncementMentionUniquenessRow[];
  }

  // Supabase typing in this repo does not know about the hand-maintained mention directory.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mentionsTable = (supabaseClient as any).from("announcement_mentions");
  const modes: Array<Exclude<AnnouncementMentionSchemaMode, "unsupported">> =
    cachedAnnouncementMentionSchemaMode === "legacy"
      ? ["legacy"]
      : cachedAnnouncementMentionSchemaMode === "modern"
        ? ["modern"]
        : ["modern", "legacy"];

  for (const mode of modes) {
    const { data, error } = await mentionsTable.select(getAnnouncementMentionUniquenessSelect(mode));

    if (!error) {
      setCachedAnnouncementMentionSchemaMode(mode);
      return (data ?? []) as AnnouncementMentionUniquenessRow[];
    }

    if (mode === "modern" && isLegacyAnnouncementMentionsSchemaError(error)) {
      setCachedAnnouncementMentionSchemaMode("legacy");
      continue;
    }

    if (isMissingSchemaObjectError(error, ["announcement_mentions"])) {
      setCachedAnnouncementMentionSchemaMode("unsupported");
      return [];
    }

    throw error;
  }

  return [];
}

async function fetchActiveAnnouncementMentionDirectory() {
  // Supabase typing in this repo does not know about the hand-maintained mention directory.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mentionsTable = (supabaseClient as any).from("announcement_mentions");
  const data = (await runAnnouncementMentionQuery(async (selectClause) =>
    await mentionsTable
      .select(selectClause)
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("label", { ascending: true })
  )) as RawAnnouncementMentionRecord[] | null;

  return ((data ?? []) as RawAnnouncementMentionRecord[]).map(mapAnnouncementMentionRecord);
}

async function mapPostsWithViewerState(rows: RawPostRecord[] | null | undefined, userId: string | null) {
  const posts = (rows ?? []).map(mapPostRecord);
  return applyViewerLikes(posts, userId);
}

export async function fetchPostById(postId: string) {
  const { userId } = await getViewerContext();
  // Supabase client typing in this repo predates the hand-maintained schema extensions for `posts`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postsTable = supabaseClient.from("posts") as any;
  const data = (await runPostQuery(async (selectClause) => postsTable.select(selectClause).eq("id", postId).single())) as RawPostRecord | null;

  const [post] = await mapPostsWithViewerState(data ? [data] : [], userId);
  if (!post) {
    throw new Error("Unable to load the latest post state.");
  }

  return post;
}

export async function sanitizePostInput(values: PostFormValues) {
  const richTextBundle =
    values.postType === "announcement"
      ? null
      : serializeRichTextBundle(
          resolveInitialRichTextDocument(values.contentRichText, values.content, "plain_text"),
          "plain_text",
        );
  const content = (richTextBundle?.plainText ?? values.content).trim();
  if (!content) {
    throw new Error(i18n.t("validation:contentRequired"));
  }

  const postType = values.postType;
  const isPinned = postType === "announcement" ? values.isPinned : false;
  const pinPriority = postType === "announcement" && isPinned ? values.pinPriority : 0;
  const publicPreviewEnabled = postType === "announcement" && values.visibility !== "admin";
  const publishedAt =
    values.status === "published" ? values.publishedAt || new Date().toISOString() : values.publishedAt || null;
  const title = values.title.trim() || null;
  const mentionDirectory = postType === "announcement" ? await fetchActiveAnnouncementMentionDirectory() : [];
  const mentions = extractAnnouncementMentions(`${title ?? ""}\n${content}`, mentionDirectory);

  return {
    post_type: postType,
    title,
    content,
    content_rich_text: postType === "announcement" ? null : richTextBundle?.document ?? null,
    content_format: postType === "announcement" ? values.contentFormat : "plain_text",
    announcement_severity: postType === "announcement" ? values.announcementSeverity : "info",
    visibility: values.visibility,
    is_pinned: isPinned,
    pin_priority: pinPriority,
    mentions,
    public_preview_enabled: publicPreviewEnabled,
    status: values.status,
    published_at: publishedAt
  };
}

export async function fetchPostsFeed() {
  const viewer = await getViewerContext();
  const data = (await runPostQuery(async (selectClause) => {
    let query = supabaseClient
      .from("posts")
      .select(selectClause)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (viewer.role !== "admin") {
      query = query.eq("visibility", "authenticated");
    }

    return await query;
  })) as RawPostRecord[] | null;

  return sortFeedPosts(await mapPostsWithViewerState(data, viewer.userId));
}

export async function fetchPinnedAnnouncements() {
  const viewer = await getViewerContext();
  const data = (await runPostQuery(async (selectClause) => {
    let query = supabaseClient
      .from("posts")
      .select(selectClause)
      .eq("post_type", "announcement")
      .eq("status", "published")
      .eq("is_pinned", true)
      .order("pin_priority", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(3);

    if (viewer.role !== "admin") {
      query = query.eq("visibility", "authenticated");
    }

    return await query;
  })) as RawPostRecord[] | null;

  return sortPinnedAnnouncements(await mapPostsWithViewerState(data, viewer.userId));
}

export async function fetchAnnouncementArchive() {
  const viewer = await getViewerContext();
  const data = (await runPostQuery(async (selectClause) => {
    let query = supabaseClient
      .from("posts")
      .select(selectClause)
      .eq("post_type", "announcement")
      .eq("status", "published")
      .order("is_pinned", { ascending: false })
      .order("pin_priority", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (viewer.role !== "admin") {
      query = query.eq("visibility", "authenticated");
    }

    return await query;
  })) as RawPostRecord[] | null;

  return mapPostsWithViewerState(data, viewer.userId);
}

export async function fetchPostsByAuthor(authorId: string) {
  const viewer = await getViewerContext();
  const data = (await runPostQuery(async (selectClause) => {
    let query = supabaseClient
      .from("posts")
      .select(selectClause)
      .eq("author_id", authorId)
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (viewer.role !== "admin") {
      query = query.eq("visibility", "authenticated");
    }

    return await query;
  })) as RawPostRecord[] | null;

  return mapPostsWithViewerState(data, viewer.userId);
}

export async function fetchPostComments(postId: string) {
  const { data, error } = await supabaseClient
    .from("post_comments")
    .select(
      `
      id,
      post_id,
      author_id,
      parent_comment_id,
      content,
      created_at,
      updated_at,
      profiles!post_comments_author_id_fkey (
        id,
        display_name,
        avatar_url
      )
    `
    )
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as Array<{
    id: string;
    post_id: string;
    author_id: string;
    parent_comment_id: string | null;
    content: string;
    created_at: string;
    updated_at: string;
    profiles?: {
      id?: string;
      display_name?: string | null;
      avatar_url?: string | null;
    } | null;
  }>).map(
    (row): PostCommentItem => ({
      id: row.id,
      post_id: row.post_id,
      author_id: row.author_id,
      parent_comment_id: row.parent_comment_id,
      content: row.content,
      created_at: row.created_at,
      updated_at: row.updated_at,
      author: {
        id: row.profiles?.id ?? row.author_id,
        name: row.profiles?.display_name || "Traveler",
        avatarUrl: row.profiles?.avatar_url ?? null,
        email: null
      }
    })
  );
}

export async function createPostComment({
  content,
  parentCommentId = null,
  postId
}: {
  content: string;
  parentCommentId?: string | null;
  postId: string;
}) {
  const message = content.trim();
  if (!message) {
    throw new Error("Comment cannot be empty.");
  }

  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !userData.user) {
    throw userError ?? new Error("No authenticated user found.");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postCommentsTable = supabaseClient.from("post_comments") as any;
  const { error } = await postCommentsTable.insert({
    author_id: userData.user.id,
    content: message,
    parent_comment_id: parentCommentId,
    post_id: postId
  });

  if (error) {
    throw error;
  }
}

export async function fetchPostReactions(postId: string) {
  const { data, error } = await supabaseClient
    .from("post_reactions")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function togglePostLike({ postId, shouldLike }: { postId: string; shouldLike: boolean }) {
  const { data: userData, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !userData.user) {
    throw userError ?? new Error("No authenticated user found.");
  }

  const userId = userData.user.id;
  if (shouldLike) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const postReactionsTable = supabaseClient.from("post_reactions") as any;
    const { error } = await postReactionsTable.insert({
      post_id: postId,
      reaction_type: "like",
      user_id: userId
    });

    if (error) {
      throw error;
    }

    return;
  }

  const { error } = await supabaseClient
    .from("post_reactions")
    .delete()
    .eq("post_id", postId)
    .eq("reaction_type", "like")
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

export async function fetchAdminPosts() {
  const viewer = await getViewerContext();
  const data = (await runPostQuery(async (selectClause) =>
    await supabaseClient
      .from("posts")
      .select(selectClause)
      .order("updated_at", { ascending: false })
  )) as RawPostRecord[] | null;

  return mapPostsWithViewerState(data, viewer.userId);
}

async function resolveAuthorIdForSave(values: PostFormValues) {
  const fallbackAuthorId = await getRequiredUserId();
  const authorEmail = values.authorEmail.trim().toLowerCase();

  if (!authorEmail) {
    return fallbackAuthorId;
  }

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id")
    .ilike("email", authorEmail)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (data?.id) {
    return data.id;
  }

  if (values.preserveOriginalAuthor) {
    throw new Error(`Could not resolve author "${authorEmail}". Turn off preserve original author to use your admin profile instead.`);
  }

  return fallbackAuthorId;
}

export async function savePost(values: PostFormValues) {
  const modernPayload = await sanitizePostInput(values);
  const authorId = await resolveAuthorIdForSave(values);
  // Supabase client typing in this repo predates the hand-maintained schema extensions for `posts`.
  // Casting is kept local to the mutation layer so the rest of the app stays typed.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postsTable = supabaseClient.from("posts") as any;

  if (values.id) {
    const data = (await runPostMutation(
      {
        ...modernPayload,
        author_id: authorId
      },
      async (payload, selectClause) => await postsTable.update(payload).eq("id", values.id).select(selectClause).single()
    )) as RawPostRecord;

    return mapPostRecord(data);
  }

  const data = (await runPostMutation(
    {
      author_id: authorId,
      ...modernPayload
    },
    async (payload, selectClause) => await postsTable.insert(payload).select(selectClause).single()
  )) as RawPostRecord;

  return mapPostRecord(data);
}

export async function createFeedPost({
  content,
  files
}: {
  content: string;
  files: File[];
}) {
  const message = content.trim();
  const normalizedContent = message || (files.length > 0 ? "Shared a new photo update." : "");
  if (!normalizedContent) {
    throw new Error("Post content cannot be empty.");
  }

  const userId = await getRequiredUserId();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postsTable = supabaseClient.from("posts") as any;
  const postType = files.length > 0 ? "photo" : "normal";
  const publishedAt = new Date().toISOString();
  const contentRichText = serializeRichTextBundle(
    resolveInitialRichTextDocument(null, normalizedContent, "plain_text"),
    "plain_text",
  ).document;
  const data = (await runPostMutation(
    {
      author_id: userId,
      content: normalizedContent,
      content_rich_text: contentRichText,
      content_format: "plain_text",
      announcement_severity: "info",
      is_pinned: false,
      mentions: extractAnnouncementMentions(normalizedContent),
      pin_priority: 0,
      post_type: postType,
      public_preview_enabled: false,
      published_at: publishedAt,
      status: "published",
      title: null,
      visibility: "authenticated"
    },
    async (payload, selectClause) => await postsTable.insert(payload).select(selectClause).single()
  )) as RawPostRecord;

  if (files.length > 0) {
    await uploadPostMedia(data.id, files);
  }

  return fetchPostById(data.id);
}

export async function deletePost(postId: string) {
  const { error } = await supabaseClient.from("posts").delete().eq("id", postId);

  if (error) {
    throw error;
  }
}

export async function uploadPostMedia(postId: string, files: File[]) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postMediaTable = supabaseClient.from("post_media") as any;
  const userId = await getRequiredUserId();
  const { data: existingMedia, error: mediaError } = await postMediaTable
    .select("sort_order")
    .eq("post_id", postId)
    .order("sort_order", { ascending: false })
    .limit(1);

  if (mediaError) {
    throw mediaError;
  }

  let nextSortOrder = (existingMedia?.[0]?.sort_order ?? -1) + 1;

  for (const file of files) {
    const safeName = `${Date.now()}-${file.name.replace(/\s+/g, "-").toLowerCase()}`;
    const storagePath = `${userId}/${postId}/${safeName}`;
    const uploadResult = await supabaseClient.storage.from("post-media").upload(storagePath, file, {
      upsert: false
    });

    if (uploadResult.error) {
      throw uploadResult.error;
    }

    const { data: publicUrlData } = supabaseClient.storage.from("post-media").getPublicUrl(storagePath);
    const { error } = await postMediaTable.insert({
      post_id: postId,
      media_type: "image",
      media_url: publicUrlData.publicUrl,
      thumbnail_url: publicUrlData.publicUrl,
      sort_order: nextSortOrder
    });

    if (error) {
      throw error;
    }

    nextSortOrder += 1;
  }
}

export async function removePostMedia(mediaId: string, mediaUrl: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postMediaTable = supabaseClient.from("post_media") as any;
  const storagePath = toStoragePath(mediaUrl);
  if (storagePath) {
    const storageResult = await supabaseClient.storage.from("post-media").remove([storagePath]);
    if (storageResult.error) {
      throw storageResult.error;
    }
  }

  const { error } = await postMediaTable.delete().eq("id", mediaId);
  if (error) {
    throw error;
  }
}

export async function updatePostMediaSortOrder(mediaId: string, sortOrder: number) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postMediaTable = supabaseClient.from("post_media") as any;
  const { error } = await postMediaTable.update({ sort_order: sortOrder }).eq("id", mediaId);

  if (error) {
    throw error;
  }
}

export async function fetchAnnouncementTeams() {
  if (cachedAnnouncementTeamsSupport === "unsupported") {
    return [];
  }

  // Supabase typing in this repo predates the hand-maintained team metadata fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const teamsTable = supabaseClient.from("teams") as any;
  const { data, error } = await teamsTable
    .select(`
      id,
      slug,
      handle,
      name,
      kind,
      org_chart_name,
      canonical_email,
      slack_alias,
      summary,
      org_chart_url,
      is_active,
      created_at,
      updated_at,
      team_memberships (
        profiles (
          id,
          display_name,
          avatar_url,
          email
        )
      )
    `)
    .order("kind", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    if (
      isMissingSchemaObjectError(error, [
        "teams",
        "team_memberships",
        "org_chart_name",
        "canonical_email",
        "slack_alias",
        "org_chart_url",
        "is_active"
      ])
    ) {
      cachedAnnouncementTeamsSupport = "unsupported";
      setSchemaSupportCache(ANNOUNCEMENT_TEAMS_SUPPORT_CACHE_KEY, "unsupported");
    }

    return [];
  }

  cachedAnnouncementTeamsSupport = "supported";
  setSchemaSupportCache(ANNOUNCEMENT_TEAMS_SUPPORT_CACHE_KEY, "supported");
  return ((data ?? []) as RawAnnouncementTeamRecord[]).map(mapAnnouncementTeamRecord);
}

export async function fetchAnnouncementMentionDirectory() {
  return fetchActiveAnnouncementMentionDirectory();
}

export async function saveAnnouncementMention(values: {
  id?: string;
  handle: string;
  label: string;
  entityType: "person" | "team";
  teamId?: string | null;
  profileEmail?: string | null;
  slackUserId?: string | null;
  slackSubteamId?: string | null;
  slackChannelId?: string | null;
  title?: string | null;
  summary?: string | null;
  canonicalEmail?: string | null;
  orgChartUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}) {
  const handle = values.handle.trim();
  if (!handle) {
    throw new Error("Mention handle is required.");
  }

  const label = values.label.trim() || `@${handle}`;
  // Supabase typing in this repo does not know about the hand-maintained mention directory.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mentionsTable = (supabaseClient as any).from("announcement_mentions");
  const existingMentions = await fetchAnnouncementMentionUniquenessRows();

  const normalizedHandle = normalizeMentionHandle(handle);
  const normalizedSlackUserId = normalizeSlackUserId(values.slackUserId);
  const normalizedSlackSubteamId = normalizeSlackSubteamId(values.slackSubteamId);
  const normalizedSlackChannelId = normalizeSlackChannelId(values.slackChannelId);
  const hasConflictingHandle = existingMentions
    .filter((entry) => entry.id !== values.id)
    .some((entry) => normalizeMentionHandle(entry.handle ?? "") === normalizedHandle);

  if (hasConflictingHandle) {
    throw new Error(`Mention handle "${handle}" already exists.`);
  }

  if (
    normalizedSlackUserId &&
    existingMentions
      .filter((entry) => entry.id !== values.id)
      .some((entry) => normalizeSlackIdentifier(entry.slack_user_id) === normalizedSlackUserId)
  ) {
    throw new Error(`Slack user ID "${normalizedSlackUserId}" is already mapped.`);
  }

  if (
    normalizedSlackSubteamId &&
    existingMentions
      .filter((entry) => entry.id !== values.id)
      .some((entry) => normalizeSlackIdentifier(entry.slack_subteam_id) === normalizedSlackSubteamId)
  ) {
    throw new Error(`Slack subteam ID "${normalizedSlackSubteamId}" is already mapped.`);
  }

  if (
    normalizedSlackChannelId &&
    existingMentions
      .filter((entry) => entry.id !== values.id)
      .some((entry) => normalizeSlackIdentifier(entry.slack_channel_id) === normalizedSlackChannelId)
  ) {
    throw new Error(`Slack channel ID "${normalizedSlackChannelId}" is already mapped.`);
  }

  let profileId: string | null = null;

  if (values.entityType === "person") {
    const email = values.profileEmail?.trim().toLowerCase() ?? "";
    if (!email) {
      throw new Error("Profile email is required for person mentions.");
    }

    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile?.id) {
      throw new Error(`No profile found for ${email}.`);
    }

    profileId = profile.id;
  } else if (!values.teamId) {
    throw new Error("Team is required for team mentions.");
  }

  const payload = {
    handle,
    label,
    entity_type: values.entityType,
    team_id: values.teamId ?? null,
    profile_id: profileId,
    slack_user_id: values.entityType === "person" ? normalizedSlackUserId : null,
    slack_subteam_id: values.entityType === "team" ? normalizedSlackSubteamId : null,
    slack_channel_id: values.entityType === "team" ? normalizedSlackChannelId : null,
    title: values.title?.trim() || null,
    summary: values.summary?.trim() || null,
    canonical_email: values.canonicalEmail?.trim() || null,
    org_chart_url: values.orgChartUrl?.trim() || null,
    sort_order: values.sortOrder ?? 0,
    is_active: values.isActive ?? true
  };

  const data = await runAnnouncementMentionMutation(payload, async (mutationPayload, selectClause) =>
    values.id
      ? await mentionsTable.update(mutationPayload).eq("id", values.id).select(selectClause).single()
      : await mentionsTable.insert(mutationPayload).select(selectClause).single()
  );

  return mapAnnouncementMentionRecord(data as RawAnnouncementMentionRecord);
}

export async function deleteAnnouncementMention(mentionId: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mentionsTable = (supabaseClient as any).from("announcement_mentions");
  const { error } = await mentionsTable.delete().eq("id", mentionId);

  if (error) {
    throw error;
  }
}
