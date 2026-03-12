import type { Database } from "@/types/database";
import type { RichTextDocument } from "@/lib/rich-text";

export type PostRow = Database["public"]["Tables"]["posts"]["Row"];
export type PostMediaRow = Database["public"]["Tables"]["post_media"]["Row"];
export type PostCommentRow = Database["public"]["Tables"]["post_comments"]["Row"];
export type PostReactionRow = Database["public"]["Tables"]["post_reactions"]["Row"];

export type PostType = PostRow["post_type"];
export type PostStatus = PostRow["status"];
export type PostVisibility = PostRow["visibility"];
export type ReactionType = PostReactionRow["reaction_type"];
export type AnnouncementSeverity = PostRow["announcement_severity"];
export type AnnouncementContentFormat = PostRow["content_format"];
export type AnnouncementMentionEntityType = "person" | "team";

export interface FeedPostAuthor {
  id: string;
  name: string;
  avatarUrl: string | null;
  email: string | null;
}

export interface AnnouncementTeamRow {
  id: string;
  slug: string;
  handle: string;
  name: string;
  kind: string;
  orgChartName: string | null;
  canonicalEmail: string | null;
  slackAlias: string | null;
  summary: string | null;
  orgChartUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  members: FeedPostAuthor[];
}

export interface AnnouncementMentionDirectoryEntry {
  id: string;
  handle: string;
  label: string;
  entityType: AnnouncementMentionEntityType;
  teamId: string | null;
  profileId: string | null;
  slackUserId: string | null;
  slackSubteamId: string | null;
  slackChannelId: string | null;
  title: string | null;
  summary: string | null;
  canonicalEmail: string | null;
  orgChartUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profile: FeedPostAuthor | null;
  team: AnnouncementTeamRow | null;
}

export interface AnnouncementMentionFormValues {
  id?: string;
  handle: string;
  label: string;
  entityType: AnnouncementMentionEntityType;
  teamId: string;
  profileEmail: string;
  slackUserId: string;
  slackSubteamId: string;
  slackChannelId: string;
  title: string;
  summary: string;
  canonicalEmail: string;
  orgChartUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface FeedPost {
  id: string;
  authorId: string;
  author: FeedPostAuthor;
  postType: PostType;
  title: string | null;
  content: string;
  contentRichText: RichTextDocument | null;
  contentFormat: AnnouncementContentFormat;
  mentions: string[];
  announcementSeverity: AnnouncementSeverity;
  visibility: PostVisibility;
  isPinned: boolean;
  pinPriority: number;
  publicPreviewEnabled: boolean;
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
  contentRichText?: RichTextDocument | null;
  contentFormat: AnnouncementContentFormat;
  announcementSeverity: AnnouncementSeverity;
  visibility: PostVisibility;
  isPinned: boolean;
  pinPriority: number;
  publicPreviewEnabled: boolean;
  authorEmail: string;
  preserveOriginalAuthor: boolean;
  status: PostStatus;
  publishedAt: string;
}

export interface PostCommentItem extends PostCommentRow {
  author: FeedPostAuthor;
}
