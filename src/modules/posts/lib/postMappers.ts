import { extractAnnouncementMentions } from "@/modules/posts/lib/announcement-utils";
import type { FeedPost, FeedPostAuthor, PostFormValues } from "@/modules/posts/types/post.types";
import type { RichTextDocument } from "@/lib/rich-text";

type CountRelation = Array<{ count: number | null }>;
type RawPostRecord = {
  id: string;
  announcement_severity?: FeedPost["announcementSeverity"];
  author_id: string;
  post_type: FeedPost["postType"];
  title: string | null;
  content: string;
  content_rich_text?: RichTextDocument | null;
  content_format?: FeedPost["contentFormat"];
  visibility: FeedPost["visibility"];
  is_pinned: boolean;
  pin_priority: number;
  mentions?: string[];
  status: FeedPost["status"];
  public_preview_enabled?: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  legacy_announcement_id?: string | null;
  profiles?: {
    id?: string;
    display_name?: string | null;
    avatar_url?: string | null;
    email?: string | null;
  } | null;
  post_media?: FeedPost["media"];
  post_comments?: CountRelation;
  post_reactions?: CountRelation;
};

function resolveAuthor(
  profile: { id?: string; display_name?: string | null; avatar_url?: string | null; email?: string | null } | null | undefined
): FeedPostAuthor {
  return {
    id: profile?.id ?? "",
    name: profile?.display_name || "Amanotes Team",
    avatarUrl: profile?.avatar_url ?? null,
    email: profile?.email ?? null
  };
}

function resolveCount(relation: CountRelation | null | undefined) {
  return relation?.[0]?.count ?? 0;
}

export function mapPostRecord(record: RawPostRecord): FeedPost {
  const media = [...((record.post_media ?? []) as FeedPost["media"])].sort((left, right) => left.sort_order - right.sort_order);

  return {
    id: record.id,
    authorId: record.author_id,
    author: resolveAuthor(record.profiles),
    postType: record.post_type,
    title: record.title,
    content: record.content,
    contentRichText: record.content_rich_text ?? null,
    contentFormat: record.content_format ?? (record.post_type === "announcement" ? "mrkdwn" : "plain_text"),
    mentions: record.mentions ?? [],
    announcementSeverity: record.announcement_severity ?? "info",
    visibility: record.visibility,
    isPinned: record.is_pinned,
    pinPriority: record.pin_priority,
    publicPreviewEnabled: record.public_preview_enabled ?? false,
    status: record.status,
    publishedAt: record.published_at,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
    legacyAnnouncementId: record.legacy_announcement_id ?? null,
    media,
    commentCount: resolveCount(record.post_comments),
    reactionCount: resolveCount(record.post_reactions),
    viewerHasLiked: false
  };
}

function getComparableDate(post: Pick<FeedPost, "publishedAt" | "createdAt">) {
  return new Date(post.publishedAt ?? post.createdAt).getTime();
}

export function sortFeedPosts(posts: FeedPost[]) {
  return [...posts].sort((left, right) => getComparableDate(right) - getComparableDate(left));
}

export function sortPinnedAnnouncements(posts: FeedPost[]) {
  return [...posts]
    .filter((post) => post.postType === "announcement" && post.isPinned && post.status === "published")
    .sort((left, right) => {
      if (right.pinPriority !== left.pinPriority) {
        return right.pinPriority - left.pinPriority;
      }

      return getComparableDate(right) - getComparableDate(left);
    })
    .slice(0, 3);
}

export function buildPreviewPost(values: PostFormValues, media: FeedPost["media"]): FeedPost {
  const publishedAt = values.publishedAt || new Date().toISOString();
  const title = values.title.trim() || null;
  const content = values.content.trim();
  const mentions = extractAnnouncementMentions(`${title ?? ""}\n${content}`);

  return {
    id: values.id ?? "preview-post",
    authorId: "preview-author",
    author: {
      id: "preview-author",
      name: "Preview",
      avatarUrl: null,
      email: values.authorEmail.trim() || null
    },
    postType: values.postType,
    title,
    content,
    contentRichText: values.contentRichText ?? null,
    contentFormat: values.contentFormat,
    mentions,
    announcementSeverity: values.announcementSeverity,
    visibility: values.visibility,
    isPinned: values.postType === "announcement" ? values.isPinned : false,
    pinPriority: values.postType === "announcement" ? values.pinPriority : 0,
    publicPreviewEnabled: values.postType === "announcement" ? values.publicPreviewEnabled : false,
    status: values.status,
    publishedAt,
    createdAt: publishedAt,
    updatedAt: publishedAt,
    legacyAnnouncementId: null,
    media,
    commentCount: 0,
    reactionCount: 0,
    viewerHasLiked: false
  };
}
