import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AnnouncementContentBlock } from "@/modules/posts/components/AnnouncementContentBlock";
import type { FeedPost } from "@/modules/posts/types/post.types";

vi.mock("@/modules/posts/hooks/usePosts", () => ({
  useAnnouncementTeams: () => ({
    data: [
      {
        id: "team-id",
        slug: "pc-comm",
        handle: "pc_comm",
        name: "People & Culture Comms",
        kind: "alias",
        created_at: "2026-03-09T00:00:00.000Z",
        updated_at: "2026-03-09T00:00:00.000Z"
      }
    ]
  })
}));

function renderWithQueryClient(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false
      }
    }
  });

  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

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
    title: overrides.title ?? "[Trip Update]",
    content:
      overrides.content ??
      "Hi @pc_comm\n> Bring your passport.\nChi tiet khung gio: [LINK_INFO_DECK], https://docs.google.com/spreadsheets/d/abc123/edit#gid=1",
    contentFormat: overrides.contentFormat ?? "mrkdwn",
    mentions: overrides.mentions ?? ["team:pc_comm"],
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

describe("announcement rendering", () => {
  it("renders Slack mentions as mention pills and shows a Google Sheets preview when no media exists", async () => {
    renderWithQueryClient(<AnnouncementContentBlock post={createAnnouncement()} />);

    expect(screen.getByText("@pc_comm")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "LINK_INFO_DECK" })).toHaveAttribute(
      "href",
      "https://docs.google.com/spreadsheets/d/abc123/edit#gid=1"
    );
    expect(await screen.findByText("Google Sheets")).toBeInTheDocument();
  });

  it("skips the link preview when the announcement already has attached media", () => {
    renderWithQueryClient(
      <AnnouncementContentBlock
        post={createAnnouncement({
          media: [
            {
              id: "media-id",
              post_id: "announcement-id",
              media_type: "image",
              media_url: "https://example.com/image.jpg",
              thumbnail_url: "https://example.com/image.jpg",
              sort_order: 0,
              created_at: "2026-03-09T10:10:00.000Z"
            }
          ]
        })}
      />
    );

    expect(screen.queryByText("Google Sheets")).not.toBeInTheDocument();
  });
});
