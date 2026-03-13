import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { PinnedAnnouncements } from "@/modules/home/components/PinnedAnnouncements";
import type { FeedPost } from "@/modules/posts/types/post.types";

function createAnnouncement(overrides: Partial<FeedPost> = {}): FeedPost {
  return {
    id: overrides.id ?? "announcement-id",
    authorId: overrides.authorId ?? "author-id",
    author: overrides.author ?? {
      id: "author-id",
      name: "Michelle",
      avatarUrl: null,
      email: "ha.nguyen@amanotes.com"
    },
    postType: "announcement",
    title: overrides.title ?? "[Pinned update title]",
    content: overrides.content ?? "Long body content that should never appear inside the pinned teaser card.",
    contentRichText: overrides.contentRichText ?? null,
    contentFormat: overrides.contentFormat ?? "mrkdwn",
    mentions: overrides.mentions ?? [],
    announcementSeverity: overrides.announcementSeverity ?? "info",
    visibility: overrides.visibility ?? "authenticated",
    isPinned: overrides.isPinned ?? true,
    pinPriority: overrides.pinPriority ?? 100,
    publicPreviewEnabled: overrides.publicPreviewEnabled ?? true,
    status: overrides.status ?? "published",
    publishedAt: overrides.publishedAt ?? "2026-03-09T10:10:00.000Z",
    createdAt: overrides.createdAt ?? "2026-03-09T10:10:00.000Z",
    updatedAt: overrides.updatedAt ?? "2026-03-09T10:10:00.000Z",
    legacyAnnouncementId: overrides.legacyAnnouncementId ?? null,
    media: overrides.media ?? [],
    commentCount: overrides.commentCount ?? 0,
    reactionCount: overrides.reactionCount ?? 0,
    viewerHasLiked: overrides.viewerHasLiked ?? false
  };
}

describe("PinnedAnnouncements", () => {
  it("shows only the pinned announcement title in the teaser card", () => {
    render(
      <MemoryRouter>
        <PinnedAnnouncements posts={[createAnnouncement()]} />
      </MemoryRouter>
    );

    expect(screen.getByText("[Pinned update title]")).toBeInTheDocument();
    expect(screen.queryByText("Long body content that should never appear inside the pinned teaser card.")).not.toBeInTheDocument();
  });

  it("renders emoji shortcodes in pinned titles as icons on a single line", () => {
    render(
      <MemoryRouter>
        <PinnedAnnouncements
          posts={[
            createAnnouncement({
              title: "[Lijiang Trip 2026: Passport & Profile Photo Session Details]\n:camera_with_flash::airplane:"
            })
          ]}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByText("[Lijiang Trip 2026: Passport & Profile Photo Session Details] 📸✈️")
    ).toBeInTheDocument();
    expect(screen.queryByText(/:camera_with_flash:|:airplane:/)).not.toBeInTheDocument();
  });

  it("condenses sidebar mode so the rail stays scannable when many posts are pinned", () => {
    render(
      <MemoryRouter>
        <PinnedAnnouncements
          sidebar
          posts={[
            createAnnouncement({ id: "a1", title: "Pinned 1" }),
            createAnnouncement({ id: "a2", title: "Pinned 2" }),
            createAnnouncement({ id: "a3", title: "Pinned 3" }),
            createAnnouncement({ id: "a4", title: "Pinned 4" }),
          ]}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Pinned 1")).toBeInTheDocument();
    expect(screen.getByText("Pinned 2")).toBeInTheDocument();
    expect(screen.getByText("Pinned 3")).toBeInTheDocument();
    expect(screen.queryByText("Pinned 4")).not.toBeInTheDocument();
    expect(screen.getByText("+1 more pinned updates")).toBeInTheDocument();
  });
});
