import { describe, expect, it } from "vitest";

import { buildReplyTree } from "@/modules/qna/lib/qnaApi";

describe("qnaApi", () => {
  it("builds a nested reply tree from flat reply rows", () => {
    const replies = buildReplyTree([
      {
        author: { avatarUrl: null, displayName: "Long", id: "user-1" },
        content: "Root",
        createdAt: "2026-03-10T10:00:00.000Z",
        depth: 0,
        id: "root-1",
        parentReplyId: null,
      },
      {
        author: { avatarUrl: null, displayName: "Mai", id: "user-2" },
        content: "Nested",
        createdAt: "2026-03-10T10:05:00.000Z",
        depth: 1,
        id: "child-1",
        parentReplyId: "root-1",
      },
    ]);

    expect(replies).toHaveLength(1);
    expect(replies[0]?.children).toHaveLength(1);
    expect(replies[0]?.children[0]?.content).toBe("Nested");
  });
});
