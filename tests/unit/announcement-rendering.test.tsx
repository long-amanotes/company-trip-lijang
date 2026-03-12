import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AnnouncementContentBlock } from "@/modules/posts/components/AnnouncementContentBlock";
import type { FeedPost } from "@/modules/posts/types/post.types";

const LIJIANG_DOC_URL =
  "https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353";

vi.mock("@/modules/posts/hooks/usePosts", () => ({
  useAnnouncementTeams: () => ({
    data: [
      {
        id: "team-id",
        slug: "pc-comm",
        handle: "pc_comm",
        name: "People & Culture Comms",
        kind: "alias",
        orgChartName: null,
        canonicalEmail: null,
        slackAlias: "pc_comm",
        summary: null,
        orgChartUrl: null,
        isActive: true,
        createdAt: "2026-03-09T00:00:00.000Z",
        updatedAt: "2026-03-09T00:00:00.000Z",
        members: []
      }
    ]
  }),
  useAnnouncementMentions: () => ({
    data: [
      {
        id: "mention-michelle",
        handle: "Michelle",
        label: "@Michelle",
        entityType: "person",
        teamId: "team-id",
        profileId: "author-id",
        slackUserId: "U011Q5212R3",
        slackSubteamId: null,
        slackChannelId: null,
        title: "Communication and Culture Lead",
        summary: "Leads Communication and Culture.",
        canonicalEmail: "ha.nguyen@amanotes.com",
        orgChartUrl: null,
        sortOrder: 0,
        isActive: true,
        createdAt: "2026-03-09T00:00:00.000Z",
        updatedAt: "2026-03-09T00:00:00.000Z",
        profile: {
          id: "author-id",
          name: "Michelle",
          avatarUrl: null,
          email: "ha.nguyen@amanotes.com"
        },
        team: {
          id: "team-id",
          slug: "pc-comm",
          handle: "pc_comm",
          name: "People & Culture Comms",
          kind: "alias",
          orgChartName: "People & Culture - Communication and Culture",
          canonicalEmail: "pc@amanotes.com",
          slackAlias: "@pc",
          summary: "Communication and Culture team.",
          orgChartUrl: null,
          isActive: true,
          createdAt: "2026-03-09T00:00:00.000Z",
          updatedAt: "2026-03-09T00:00:00.000Z",
          members: [
            {
              id: "author-id",
              name: "Michelle",
              avatarUrl: null,
              email: "ha.nguyen@amanotes.com"
            }
          ]
        }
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

  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </MemoryRouter>
  );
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
    contentRichText: overrides.contentRichText ?? null,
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

  it("renders bare alias phrases as links when the alias is defined elsewhere in the same body", () => {
    renderWithQueryClient(
      <AnnouncementContentBlock
        post={createAnnouncement({
          content: `Kiem tra lai PARTICIPANT LIST truoc khi nop ho so.\nPARTICIPANT LIST: ${LIJIANG_DOC_URL}`
        })}
      />
    );

    expect(screen.getByRole("link", { name: "PARTICIPANT LIST" })).toHaveAttribute(
      "href",
      LIJIANG_DOC_URL
    );
    expect(screen.queryByText(`PARTICIPANT LIST: ${LIJIANG_DOC_URL}`)).not.toBeInTheDocument();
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

  it("opens a CTA drawer for configured person mentions", () => {
    renderWithQueryClient(
      <AnnouncementContentBlock
        post={createAnnouncement({
          content: "Ping @Michelle for help."
        })}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "@Michelle" }));

    expect(screen.getByText("Communication and Culture Lead")).toBeInTheDocument();
    expect(screen.getByText("People & Culture - Communication and Culture")).toBeInTheDocument();
    expect(screen.getAllByText("ha.nguyen@amanotes.com")).toHaveLength(2);
  });
});
