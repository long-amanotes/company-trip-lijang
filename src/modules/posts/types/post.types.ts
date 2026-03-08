import type { Database } from "@/types/database";

export type PostRow = Database["public"]["Tables"]["posts"]["Row"];
export type PostMediaRow = Database["public"]["Tables"]["post_media"]["Row"];
export type PostCommentRow = Database["public"]["Tables"]["post_comments"]["Row"];
export type PostReactionRow = Database["public"]["Tables"]["post_reactions"]["Row"];

export type PostType = PostRow["post_type"];
export type PostStatus = PostRow["status"];
export type PostVisibility = PostRow["visibility"];
export type ReactionType = PostReactionRow["reaction_type"];

export interface FeedPostAuthor {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface FeedPost {
  id: string;
  authorId: string;
  author: FeedPostAuthor;
  postType: PostType;
  title: string | null;
  content: string;
  visibility: PostVisibility;
  isPinned: boolean;
  pinPriority: number;
  status: PostStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  legacyAnnouncementId: string | null;
  media: PostMediaRow[];
  commentCount: number;
  reactionCount: number;
  viewerHasLiked: boolean;
}

export interface PostFormValues {
  id?: string;
  postType: PostType;
  title: string;
  content: string;
  visibility: PostVisibility;
  isPinned: boolean;
  pinPriority: number;
  status: PostStatus;
  publishedAt: string;
}

export interface PostCommentItem extends PostCommentRow {
  author: FeedPostAuthor;
}
