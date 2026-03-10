import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "@/i18n";
import { AnnouncementsWidget } from "@/components/landing/announcements-widget";
import { supabaseClient } from "@/utility/supabase-client";

describe("public announcements widget", () => {
  const not = vi.fn();

  beforeEach(() => {
    not.mockReset();
    vi.spyOn(supabaseClient, "from").mockImplementation(() => {
      const chain = {
        select: vi.fn(() => chain),
        not: vi.fn(() => {
          not();
          return chain;
        }),
        eq: vi.fn(() => chain),
        or: vi.fn(() => chain),
        order: vi.fn(async () => ({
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
            }
          ],
          error: null
        }))
      };

      return chain as never;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the title and severity/date only for projected public announcements", async () => {
    render(<AnnouncementsWidget />);

    expect(await screen.findByText("[Trip Update]")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Mar 9")).toBeInTheDocument();
    });
    expect(screen.queryByText("This should stay hidden on the public landing widget.")).not.toBeInTheDocument();
    expect(not).not.toHaveBeenCalled();
  });
});
