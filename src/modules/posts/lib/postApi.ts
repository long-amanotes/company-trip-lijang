import i18n from "@/i18n";
import { extractAnnouncementMentions } from "@/modules/posts/lib/announcement-utils";
import { supabaseClient } from "@/utility/supabase-client";
import type { FeedPost, PostCommentItem, PostFormValues } from "@/modules/posts/types/post.types";
import { mapPostRecord, sortFeedPosts, sortPinnedAnnouncements } from "@/modules/posts/lib/postMappers";
import type { AppRole } from "@/types/app";

const MODERN_POST_SELECT = `
  id,
  author_id,
  post_type,
  title,
  content,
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
  message?: string | null;
};

type PostSchemaMode = "legacy" | "modern";

let cachedPostSchemaMode: PostSchemaMode | null = null;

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
      message.includes("posts.public_preview_enabled"))
  );
}

function stripUnsupportedPostFields<T extends Record<string, unknown>>(payload: T) {
  const legacyPayload = { ...payload } as Record<string, unknown>;
  delete legacyPayload.content_format;
  delete legacyPayload.announcement_severity;
  delete legacyPayload.public_preview_enabled;
  return legacyPayload;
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
      cachedPostSchemaMode = mode;
      return result.data;
    }

    if (mode === "modern" && isLegacyPostsSchemaError(result.error)) {
      cachedPostSchemaMode = "legacy";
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
      cachedPostSchemaMode = mode;
      return result.data;
    }

    if (mode === "modern" && isLegacyPostsSchemaError(result.error)) {
      cachedPostSchemaMode = "legacy";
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

export function sanitizePostInput(values: PostFormValues) {
  const content = values.content.trim();
  if (!content) {
    throw new Error(i18n.t("validation:contentRequired"));
  }

  const postType = values.postType;
  const isPinned = postType === "announcement" ? values.isPinned : false;
  const pinPriority = postType === "announcement" && isPinned ? values.pinPriority : 0;
  const publishedAt =
    values.status === "published" ? values.publishedAt || new Date().toISOString() : values.publishedAt || null;
  const title = values.title.trim() || null;
  const mentions = extractAnnouncementMentions(`${title ?? ""}\n${content}`);

  return {
    post_type: postType,
    title,
    content,
    content_format: postType === "announcement" ? values.contentFormat : "plain_text",
    announcement_severity: postType === "announcement" ? values.announcementSeverity : "info",
    visibility: values.visibility,
    is_pinned: isPinned,
    pin_priority: pinPriority,
    mentions,
    public_preview_enabled: postType === "announcement" ? values.publicPreviewEnabled : false,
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
  const modernPayload = sanitizePostInput(values);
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
  const data = (await runPostMutation(
    {
      author_id: userId,
      content: normalizedContent,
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
  const { data, error } = await supabaseClient
    .from("teams")
    .select("*")
    .order("kind", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    return [];
  }

  return data ?? [];
}
