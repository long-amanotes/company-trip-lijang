import { describe, expect, it } from "vitest";

import { buildQuestionInsertPayload } from "@/modules/qna/lib/question-submission";

describe("buildQuestionInsertPayload", () => {
  it("uses the authenticated author id when available", () => {
    const payload = buildQuestionInsertPayload({
      authorId: "user-123",
      content: "  Hello from Q&A  ",
      isAnonymous: false,
    });

    expect(payload).toMatchObject({
      author_id: "user-123",
      content: "Hello from Q&A",
      guest_email: null,
      guest_name: null,
      is_anonymous: false,
      is_pinned: false,
      is_public: true,
    });
  });

  it("keeps the author id for authenticated anonymous posts", () => {
    const payload = buildQuestionInsertPayload({
      authorId: "user-123",
      content: "Anonymous but attributable internally",
      isAnonymous: true,
    });

    expect(payload).toMatchObject({
      author_id: "user-123",
      guest_name: null,
      is_anonymous: true,
    });
  });

  it("falls back to guest names for unauthenticated submissions", () => {
    expect(
      buildQuestionInsertPayload({
        content: "Guest question",
        isAnonymous: false,
      })
    ).toMatchObject({
      author_id: null,
      guest_name: "Guest",
      is_anonymous: false,
    });

    expect(
      buildQuestionInsertPayload({
        content: "Anonymous guest question",
        isAnonymous: true,
      })
    ).toMatchObject({
      author_id: null,
      guest_name: "Anonymous",
      is_anonymous: true,
    });
  });
});
