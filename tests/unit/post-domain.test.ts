import { describe, expect, it } from "vitest";

import { sanitizePostInput } from "@/modules/posts/lib/postApi";
import { sortPinnedAnnouncements } from "@/modules/posts/lib/postMappers";
import type { FeedPost } from "@/modules/posts/types/post.types";

function createPost(overrides: Partial<FeedPost>): FeedPost {
  return {
    id: overrides.id ?? "post-id",
    authorId: overrides.authorId ?? "author-id",
    author: overrides.author ?? { id: "author-id", name: "Author", avatarUrl: null, email: "author@amanotes.com" },
    postType: overrides.postType ?? "announcement",
    title: overrides.title ?? "Title",
    content: overrides.content ?? "Content",
    contentRichText: overrides.contentRichText ?? null,
    contentFormat: overrides.contentFormat ?? "mrkdwn",
    mentions: overrides.mentions ?? [],
    announcementSeverity: overrides.announcementSeverity ?? "info",
    visibility: overrides.visibility ?? "authenticated",
    isPinned: overrides.isPinned ?? true,
    pinPriority: overrides.pinPriority ?? 0,
    publicPreviewEnabled: overrides.publicPreviewEnabled ?? true,
    status: overrides.status ?? "published",
    publishedAt: overrides.publishedAt ?? "2026-03-08T09:00:00.000Z",
    createdAt: overrides.createdAt ?? "2026-03-08T09:00:00.000Z",
    updatedAt: overrides.updatedAt ?? "2026-03-08T09:00:00.000Z",
    legacyAnnouncementId: overrides.legacyAnnouncementId ?? null,
    media: overrides.media ?? [],
    commentCount: overrides.commentCount ?? 0,
    reactionCount: overrides.reactionCount ?? 0,
    viewerHasLiked: overrides.viewerHasLiked ?? false
  };
}

describe("post domain helpers", () => {
  it("sorts pinned announcements by pin priority then publish time", () => {
    const posts = sortPinnedAnnouncements([
      createPost({ id: "a", pinPriority: 10, publishedAt: "2026-03-08T09:00:00.000Z" }),
      createPost({ id: "b", pinPriority: 100, publishedAt: "2026-03-07T09:00:00.000Z" }),
      createPost({ id: "c", pinPriority: 100, publishedAt: "2026-03-08T08:00:00.000Z" }),
      createPost({ id: "d", postType: "normal", pinPriority: 999, publishedAt: "2026-03-09T09:00:00.000Z" })
    ]);

    expect(posts.map((post) => post.id)).toEqual(["c", "b", "a"]);
  });

  it("prevents non-announcement posts from being pinned", async () => {
    const payload = await sanitizePostInput({
      postType: "photo",
      title: "",
      content: "Photo update",
      contentFormat: "plain_text",
      announcementSeverity: "info",
      visibility: "authenticated",
      isPinned: true,
      pinPriority: 200,
      publicPreviewEnabled: true,
      authorEmail: "",
      preserveOriginalAuthor: false,
      status: "published",
      publishedAt: ""
    });

    expect(payload.is_pinned).toBe(false);
    expect(payload.pin_priority).toBe(0);
    expect(payload.public_preview_enabled).toBe(false);
    expect(payload.content_rich_text).toBeTruthy();
  });

  it("stores normalized mentions on announcement payloads", async () => {
    const payload = await sanitizePostInput({
      postType: "announcement",
      title: "[Trip Update]",
      content: "Hi @channel and @pc_comm",
      contentFormat: "mrkdwn",
      announcementSeverity: "info",
      visibility: "authenticated",
      isPinned: true,
      pinPriority: 50,
      publicPreviewEnabled: true,
      authorEmail: "ha.nguyen@amanotes.com",
      preserveOriginalAuthor: true,
      status: "published",
      publishedAt: ""
    });

    expect(payload.mentions).toEqual(["channel:all", "team:pc_comm"]);
    expect(payload.public_preview_enabled).toBe(true);
  });

  it("keeps admin-only announcements off the public landing widget", async () => {
    const payload = await sanitizePostInput({
      postType: "announcement",
      title: "[Internal Update]",
      content: "For admins only",
      contentFormat: "mrkdwn",
      announcementSeverity: "warning",
      visibility: "admin",
      isPinned: true,
      pinPriority: 30,
      publicPreviewEnabled: true,
      authorEmail: "ha.nguyen@amanotes.com",
      preserveOriginalAuthor: true,
      status: "published",
      publishedAt: ""
    });

    expect(payload.public_preview_enabled).toBe(false);
    expect(payload.content_rich_text).toBeNull();
  });
});
