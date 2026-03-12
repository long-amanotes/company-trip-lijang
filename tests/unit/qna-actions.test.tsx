import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode } from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { qnaKeys } from "@/modules/qna/hooks/qnaKeys";
import { useQnaActions } from "@/modules/qna/hooks/useQnaActions";
import type { QnaPollItem, QnaQuestionItem, QnaReplyNode } from "@/modules/qna/types/qna.types";

const mockUseGetIdentity = vi.fn();
const mockTrackQuestionCreated = vi.fn();
const mockTrackPollVoted = vi.fn();
const mockCreateQnaQuestion = vi.fn();
const mockCreateQnaReply = vi.fn();
const mockToggleQnaQuestionLike = vi.fn();
const mockVoteQnaPoll = vi.fn();

vi.mock("@refinedev/core", () => ({
  useGetIdentity: () => mockUseGetIdentity(),
}));

vi.mock("@/analytics/analytics-service", () => ({
  trackQuestionCreated: (...args: unknown[]) => mockTrackQuestionCreated(...args),
  trackPollVoted: (...args: unknown[]) => mockTrackPollVoted(...args),
}));

vi.mock("@/modules/qna/lib/qnaApi", () => ({
  createQnaQuestion: (...args: unknown[]) => mockCreateQnaQuestion(...args),
  createQnaReply: (...args: unknown[]) => mockCreateQnaReply(...args),
  toggleQnaQuestionLike: (...args: unknown[]) => mockToggleQnaQuestionLike(...args),
  voteQnaPoll: (...args: unknown[]) => mockVoteQnaPoll(...args),
}));

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, reject, resolve };
}

function renderWithQueryClient(ui: ReactNode, queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

function Harness() {
  const { submitReply, toggleLike, votePoll } = useQnaActions();

  const poll: QnaPollItem = {
    id: "poll-1",
    createdAt: "2026-03-12T09:00:00.000Z",
    question: "When should we leave?",
    totalVotes: 6,
    viewerVoteOptionId: null,
    options: [
      { id: "opt-1", sortOrder: 1, text: "6:00", voteCount: 4, viewerHasVoted: false },
      { id: "opt-2", sortOrder: 2, text: "6:30", voteCount: 2, viewerHasVoted: false },
    ],
  };

  return (
    <div>
      <button type="button" onClick={() => void toggleLike("question-1", false)}>
        like
      </button>
      <button type="button" onClick={() => void submitReply("question-1", "Reply now", null, 0)}>
        reply
      </button>
      <button type="button" onClick={() => void votePoll(poll, "opt-1")}>
        vote
      </button>
    </div>
  );
}

const question: QnaQuestionItem = {
  author: {
    avatarUrl: null,
    displayName: "Ops",
    id: "author-1",
  },
  content: "Question body",
  createdAt: "2026-03-10T10:00:00.000Z",
  id: "question-1",
  isAnonymous: false,
  isPinned: false,
  likeCount: 1,
  previewReplies: [],
  replyCount: 0,
  viewerHasLiked: false,
};

const poll: QnaPollItem = {
  id: "poll-1",
  createdAt: "2026-03-12T09:00:00.000Z",
  question: "When should we leave?",
  totalVotes: 6,
  viewerVoteOptionId: null,
  options: [
    { id: "opt-1", sortOrder: 1, text: "6:00", voteCount: 4, viewerHasVoted: false },
    { id: "opt-2", sortOrder: 2, text: "6:30", voteCount: 2, viewerHasVoted: false },
  ],
};

describe("useQnaActions", () => {
  beforeEach(() => {
    mockUseGetIdentity.mockReset();
    mockTrackQuestionCreated.mockReset();
    mockTrackPollVoted.mockReset();
    mockCreateQnaQuestion.mockReset();
    mockCreateQnaReply.mockReset();
    mockToggleQnaQuestionLike.mockReset();
    mockVoteQnaPoll.mockReset();

    mockUseGetIdentity.mockReturnValue({
      data: {
        avatarUrl: null,
        displayName: "Long Nguyen",
        email: "long@example.com",
        id: "user-1",
      },
    });
  });

  it("optimistically updates like state in feed and detail cache", async () => {
    const deferred = createDeferred<boolean>();
    const queryClient = new QueryClient();
    const user = userEvent.setup();

    mockToggleQnaQuestionLike.mockReturnValue(deferred.promise);

    queryClient.setQueryData(qnaKeys.feed, [question]);
    queryClient.setQueryData(qnaKeys.detail(question.id), question);

    renderWithQueryClient(<Harness />, queryClient);

    await user.click(screen.getByRole("button", { name: "like" }));

    await waitFor(() => {
      const feed = queryClient.getQueryData<QnaQuestionItem[]>(qnaKeys.feed);
      const detail = queryClient.getQueryData<QnaQuestionItem | null>(qnaKeys.detail(question.id));

      expect(feed?.[0].viewerHasLiked).toBe(true);
      expect(feed?.[0].likeCount).toBe(2);
      expect(detail?.viewerHasLiked).toBe(true);
      expect(detail?.likeCount).toBe(2);
    });

    deferred.resolve(true);
    await deferred.promise;
  });

  it("optimistically appends a new root reply and increments counts", async () => {
    const deferred = createDeferred<void>();
    const queryClient = new QueryClient();
    const user = userEvent.setup();

    mockCreateQnaReply.mockReturnValue(deferred.promise);

    queryClient.setQueryData(qnaKeys.feed, [question]);
    queryClient.setQueryData(qnaKeys.detail(question.id), question);
    queryClient.setQueryData<QnaReplyNode[]>(qnaKeys.replies(question.id), []);

    renderWithQueryClient(<Harness />, queryClient);

    await user.click(screen.getByRole("button", { name: "reply" }));

    await waitFor(() => {
      const feed = queryClient.getQueryData<QnaQuestionItem[]>(qnaKeys.feed);
      const detail = queryClient.getQueryData<QnaQuestionItem | null>(qnaKeys.detail(question.id));
      const replies = queryClient.getQueryData<QnaReplyNode[]>(qnaKeys.replies(question.id));

      expect(feed?.[0].replyCount).toBe(1);
      expect(feed?.[0].previewReplies).toHaveLength(1);
      expect(detail?.replyCount).toBe(1);
      expect(replies?.[0].content).toBe("Reply now");
    });

    deferred.resolve();
    await deferred.promise;
  });

  it("optimistically updates poll vote state", async () => {
    const deferred = createDeferred<string>();
    const queryClient = new QueryClient();
    const user = userEvent.setup();

    mockVoteQnaPoll.mockReturnValue(deferred.promise);

    queryClient.setQueryData(qnaKeys.polls, [poll]);

    renderWithQueryClient(<Harness />, queryClient);

    await user.click(screen.getByRole("button", { name: "vote" }));

    await waitFor(() => {
      const currentPoll = queryClient.getQueryData<QnaPollItem[]>(qnaKeys.polls)?.[0];

      expect(currentPoll?.viewerVoteOptionId).toBe("opt-1");
      expect(currentPoll?.totalVotes).toBe(7);
      expect(currentPoll?.options[0]?.voteCount).toBe(5);
      expect(currentPoll?.options[0]?.viewerHasVoted).toBe(true);
    });

    deferred.resolve("opt-1");
    await deferred.promise;
  });
});
