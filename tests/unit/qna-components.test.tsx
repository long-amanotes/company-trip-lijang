import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import "@/i18n";
import { QnaComposer } from "@/modules/qna/components/QnaComposer";
import { QnaPollHistorySection } from "@/modules/qna/components/QnaPollHistorySection";
import { QnaPollCard } from "@/modules/qna/components/QnaPollCard";
import { QnaQuestionCard } from "@/modules/qna/components/QnaQuestionCard";
import type { QnaPollItem, QnaQuestionItem } from "@/modules/qna/types/qna.types";
import type { AppIdentity } from "@/types/app";

const identity: AppIdentity = {
  avatarUrl: null,
  displayName: "Long Nguyen",
  email: "long@example.com",
  id: "user-1",
  role: "user",
};

const baseQuestion: QnaQuestionItem = {
  author: {
    avatarUrl: null,
    displayName: "Travel Ops",
    id: "author-1",
  },
  content: "Where should we meet before airport transfer?",
  createdAt: "2026-03-10T10:00:00.000Z",
  id: "question-1",
  isAnonymous: false,
  isPinned: true,
  likeCount: 3,
  previewReplies: [
    {
      author: {
        avatarUrl: null,
        displayName: "Mai",
        id: "reply-author-1",
      },
      content: "Lobby A works for me.",
      createdAt: "2026-03-10T10:10:00.000Z",
      id: "reply-1",
    },
  ],
  replyCount: 2,
  viewerHasLiked: true,
};

const poll: QnaPollItem = {
  id: "poll-1",
  createdAt: "2026-03-12T09:00:00.000Z",
  options: [
    { id: "opt-1", sortOrder: 1, text: "6:00", voteCount: 4, viewerHasVoted: false },
    { id: "opt-2", sortOrder: 2, text: "6:30", voteCount: 2, viewerHasVoted: false },
  ],
  question: "Preferred departure time?",
  totalVotes: 6,
  viewerVoteOptionId: null,
};

describe("Q&A components", () => {
  it("expands from a compact threads-like entry and submits with anonymous preference", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <QnaComposer identity={identity} isPending={false} onSubmit={onSubmit} />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: "Ask a question..." })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Ask a question...")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ask a question..." }));

    await user.type(screen.getByPlaceholderText("Ask a question..."), "Can we shift breakfast?");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(onSubmit).toHaveBeenCalledWith("Can we shift breakfast?", true);
  });

  it("collapses again when the draft is cancelled", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <QnaComposer identity={identity} isPending={false} onSubmit={onSubmit} />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Ask a question..." }));
    await user.type(screen.getByPlaceholderText("Ask a question..."), "Need the itinerary doc link");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByPlaceholderText("Ask a question...")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ask a question..." })).toBeInTheDocument();
  });

  it("renders poll distribution inline", () => {
    render(<QnaPollCard poll={poll} />);

    expect(screen.getByText("Preferred departure time?")).toBeInTheDocument();
    expect(screen.getByText("67%")).toBeInTheDocument();
    expect(screen.getByText("33%")).toBeInTheDocument();
    expect(screen.getByText(/6 votes/)).toBeInTheDocument();
  });

  it("lets the user vote from the poll card", async () => {
    const user = userEvent.setup();
    const onVote = vi.fn();

    render(<QnaPollCard poll={poll} onVote={onVote} />);

    await user.click(screen.getByRole("button", { name: /6:00/i }));

    expect(onVote).toHaveBeenCalledWith("opt-1");
  });

  it("renders poll history with the user's selected option", () => {
    render(
      <QnaPollHistorySection
        polls={[
          {
            ...poll,
            id: "poll-2",
            question: "Which dinner slot worked best?",
            viewerVoteOptionId: "opt-2",
            options: [
              { id: "opt-1", sortOrder: 1, text: "18:00", voteCount: 3, viewerHasVoted: false },
              { id: "opt-2", sortOrder: 2, text: "19:00", voteCount: 5, viewerHasVoted: true },
            ],
          },
        ]}
      />
    );

    expect(screen.getByText("Poll history")).toBeInTheDocument();
    expect(screen.getByText("Which dinner slot worked best?")).toBeInTheDocument();
    expect(screen.getByText(/You voted: 19:00/i)).toBeInTheDocument();
  });

  it("shows only two past polls until the user expands the history", async () => {
    const user = userEvent.setup();

    render(
      <QnaPollHistorySection
        polls={[
          {
            ...poll,
            id: "poll-2",
            question: "Which dinner slot worked best?",
          },
          {
            ...poll,
            id: "poll-3",
            question: "Which lunch time worked best?",
          },
          {
            ...poll,
            id: "poll-4",
            question: "Which spa slot worked best?",
          },
        ]}
      />
    );

    expect(screen.getByText("Which dinner slot worked best?")).toBeInTheDocument();
    expect(screen.getByText("Which lunch time worked best?")).toBeInTheDocument();
    expect(screen.queryByText("Which spa slot worked best?")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /see more/i }));

    expect(screen.getByText("Which spa slot worked best?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /show less/i })).toBeInTheDocument();
  });

  it("shows preview replies and thread CTA on feed cards", () => {
    render(
      <MemoryRouter>
        <QnaQuestionCard identity={identity} question={baseQuestion} />
      </MemoryRouter>
    );

    expect(screen.getByText("Where should we meet before airport transfer?")).toBeInTheDocument();
    expect(screen.getByText("Lobby A works for me.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /view thread/i })).toBeInTheDocument();
  });

  it("shows empty reply state in detail mode", () => {
    render(
      <MemoryRouter>
        <QnaQuestionCard detailMode identity={identity} question={{ ...baseQuestion, previewReplies: [], replyCount: 0 }} />
      </MemoryRouter>
    );

    expect(screen.getByText("No replies yet. Start the thread.")).toBeInTheDocument();
  });
});
