import { beforeEach, describe, expect, it, vi } from "vitest";

describe("postApi legacy schema fallback", () => {
  beforeEach(() => {
    vi.resetModules();
    window.sessionStorage.clear();
  });

  it("retries with the legacy select when content_rich_text is missing", async () => {
    const selectClauses: string[] = [];
    const responses = [
      {
        data: null,
        error: {
          code: "42703",
          details: null,
          hint: null,
          message: "column posts.content_rich_text does not exist"
        }
      },
      {
        data: [
          {
            id: "post-1",
            author_id: "author-1",
            post_type: "announcement",
            title: "Fallback works",
            content: "Legacy schema post",
            visibility: "authenticated",
            is_pinned: true,
            pin_priority: 30,
            mentions: [],
            status: "published",
            published_at: "2026-03-08T09:00:00.000Z",
            created_at: "2026-03-08T09:00:00.000Z",
            updated_at: "2026-03-08T09:00:00.000Z",
            legacy_announcement_id: null,
            profiles: {
              id: "author-1",
              display_name: "Author",
              avatar_url: null,
              email: "author@example.com"
            },
            post_media: [],
            post_comments: [{ count: 2 }],
            post_reactions: [{ count: 5 }]
          }
        ],
        error: null
      }
    ];

    vi.doMock("@/utility/supabase-client", () => {
      const createPostsQuery = () => {
        const builder = {
          select(selectClause: string) {
            selectClauses.push(selectClause);
            return builder;
          },
          eq() {
            return builder;
          },
          order() {
            return builder;
          },
          limit() {
            return builder;
          },
          then(onFulfilled?: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) {
            const response = responses.shift() ?? { data: [], error: null };
            return Promise.resolve(response).then(onFulfilled, onRejected);
          }
        };

        return builder;
      };

      return {
        supabaseClient: {
          auth: {
            getUser: async () => ({
              data: { user: null },
              error: null
            })
          },
          from(table: string) {
            if (table !== "posts") {
              throw new Error(`Unexpected table ${table}`);
            }

            return createPostsQuery();
          }
        }
      };
    });

    const { fetchPostsFeed } = await import("@/modules/posts/lib/postApi");
    const posts = await fetchPostsFeed();

    expect(posts).toHaveLength(1);
    expect(posts[0]?.id).toBe("post-1");
    expect(posts[0]?.contentRichText).toBeNull();
    expect(posts[0]?.commentCount).toBe(2);
    expect(posts[0]?.reactionCount).toBe(5);
    expect(selectClauses).toHaveLength(2);
    expect(selectClauses[0]).toContain("content_rich_text");
    expect(selectClauses[1]).not.toContain("content_rich_text");
  });
});
