import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "@/i18n";
import { AnnouncementsWidget } from "@/components/landing/announcements-widget";
import { supabaseClient } from "@/utility/supabase-client";

describe("public announcements widget", () => {
  const lte = vi.fn();
  const limit = vi.fn();
  const onRequireLogin = vi.fn();

  beforeEach(() => {
    lte.mockReset();
    limit.mockReset();
    onRequireLogin.mockReset();
    vi.spyOn(supabaseClient, "from").mockImplementation(() => {
      const chain = {
        select: vi.fn(() => chain),
        eq: vi.fn(() => chain),
        lte: vi.fn(() => {
          lte();
          return chain;
        }),
        or: vi.fn(() => chain),
        order: vi.fn(() => chain),
        limit: vi.fn(async () => {
          limit();
          return {
          data: [
            {
              id: "announcement-id",
              title: "[Trip Update]",
              content: "This should stay hidden on the public landing widget.",
              severity: "info",
              is_pinned: true,
              is_public: true,
              source_post_id: "post-id",
              published_at: "2026-03-09T10:10:00.000Z",
              created_at: "2026-03-09T10:10:00.000Z",
              updated_at: "2026-03-09T10:10:00.000Z",
              active_from: null,
              expires_at: null,
              updated_by: null
            },
            {
              id: "older-announcement-id",
              title: "[Older Trip Update]",
              content: "This should also stay hidden.",
              severity: "warning",
              is_pinned: true,
              is_public: true,
              source_post_id: "older-post-id",
              published_at: "2026-03-08T10:10:00.000Z",
              created_at: "2026-03-08T10:10:00.000Z",
              updated_at: "2026-03-08T10:10:00.000Z",
              active_from: null,
              expires_at: null,
              updated_by: null
            },
            {
              id: "third-announcement-id",
              title: "[Third Trip Update]",
              content: "Third teaser body",
              severity: "critical",
              is_pinned: false,
              is_public: true,
              source_post_id: "third-post-id",
              published_at: "2026-03-07T10:10:00.000Z",
              created_at: "2026-03-07T10:10:00.000Z",
              updated_at: "2026-03-07T10:10:00.000Z",
              active_from: null,
              expires_at: null,
              updated_by: null
            },
            {
              id: "fourth-announcement-id",
              title: "[Fourth Trip Update]",
              content: "Fourth teaser body",
              severity: "info",
              is_pinned: false,
              is_public: true,
              source_post_id: "fourth-post-id",
              published_at: "2026-03-06T10:10:00.000Z",
              created_at: "2026-03-06T10:10:00.000Z",
              updated_at: "2026-03-06T10:10:00.000Z",
              active_from: null,
              expires_at: null,
              updated_by: null
            }
          ],
          error: null
        };
        })
      };

      return chain as never;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders up to three projected public announcements and hides the body copy", async () => {
    const user = userEvent.setup();
    render(<AnnouncementsWidget onRequireLogin={onRequireLogin} />);

    expect(await screen.findByText("[Trip Update]")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Mar 9")).toBeInTheDocument();
    });
    expect(screen.getByText("[Older Trip Update]")).toBeInTheDocument();
    expect(screen.getByText("[Third Trip Update]")).toBeInTheDocument();
    expect(screen.queryByText("[Fourth Trip Update]")).not.toBeInTheDocument();
    expect(screen.queryByText("This should stay hidden on the public landing widget.")).not.toBeInTheDocument();
    expect(lte).toHaveBeenCalledTimes(1);
    expect(limit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByText("[Trip Update]").closest("button")!);
    expect(onRequireLogin).toHaveBeenCalledTimes(1);
  });
});
