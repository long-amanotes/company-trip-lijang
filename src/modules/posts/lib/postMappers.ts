import type { FeedPost, FeedPostAuthor, PostFormValues } from "@/modules/posts/types/post.types";

type CountRelation = Array<{ count: number | null }>;
type RawPostRecord = {
  id: string;
  author_id: string;
  post_type: FeedPost["postType"];
  title: string | null;
  content: string;
  visibility: FeedPost["visibility"];
  is_pinned: boolean;
  pin_priority: number;
  status: FeedPost["status"];
  published_at: string | null;
  created_at: string;
  updated_at: string;
  legacy_announcement_id?: string | null;
  profiles?: {
    id?: string;
    display_name?: string | null;
    avatar_url?: string | null;
  } | null;
  post_media?: FeedPost["media"];
  post_comments?: CountRelation;
  post_reactions?: CountRelation;
};

function resolveAuthor(profile: { id?: string; display_name?: string | null; avatar_url?: string | null } | null | undefined): FeedPostAuthor {
  return {
    id: profile?.id ?? "",
    name: profile?.display_name || "Amanotes Team",
    avatarUrl: profile?.avatar_url ?? null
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
    visibility: record.visibility,
    isPinned: record.is_pinned,
    pinPriority: record.pin_priority,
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

  return {
    id: values.id ?? "preview-post",
    authorId: "preview-author",
    author: {
      id: "preview-author",
      name: "Preview",
      avatarUrl: null
    },
    postType: values.postType,
    title: values.title.trim() || null,
    content: values.content.trim(),
    visibility: values.visibility,
    isPinned: values.postType === "announcement" ? values.isPinned : false,
    pinPriority: values.postType === "announcement" ? values.pinPriority : 0,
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
