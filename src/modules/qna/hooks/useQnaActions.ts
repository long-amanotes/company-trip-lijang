import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useGetIdentity } from "@refinedev/core";

import { trackPollVoted, trackQuestionCreated } from "@/analytics/analytics-service";
import {
  createQnaQuestion,
  createQnaReply,
  toggleQnaQuestionLike,
  voteQnaPoll,
} from "@/modules/qna/lib/qnaApi";
import { qnaKeys } from "@/modules/qna/hooks/qnaKeys";
import type { QnaPollItem, QnaQuestionItem, QnaReplyNode } from "@/modules/qna/types/qna.types";
import type { AppIdentity } from "@/types/app";

function updateQuestionCollection(
  questions: QnaQuestionItem[] | undefined,
  questionId: string,
  updater: (question: QnaQuestionItem) => QnaQuestionItem
) {
  if (!questions) {
    return questions;
  }

  return questions.map((question) =>
    question.id === questionId ? updater(question) : question
  );
}

function updateReplyTree(
  replies: QnaReplyNode[] | undefined,
  parentReplyId: string | null,
  nextReply: QnaReplyNode
): QnaReplyNode[] {
  if (!replies) {
    return parentReplyId ? [] : [nextReply];
  }

  if (!parentReplyId) {
    return [...replies, nextReply];
  }

  return replies.map((reply) => {
    if (reply.id === parentReplyId) {
      return {
        ...reply,
        children: [...reply.children, nextReply],
      };
    }

    if (reply.children.length === 0) {
      return reply;
    }

    return {
      ...reply,
      children: updateReplyTree(reply.children, parentReplyId, nextReply),
    };
  });
}

function applyOptimisticPollVote(
  poll: QnaPollItem | null | undefined,
  nextOptionId: string
) {
  if (!poll || poll.viewerVoteOptionId === nextOptionId) {
    return poll;
  }

  const currentOptionId = poll.viewerVoteOptionId;

  return {
    ...poll,
    totalVotes: poll.totalVotes + (currentOptionId ? 0 : 1),
    viewerVoteOptionId: nextOptionId,
    options: poll.options.map((option) => {
      if (option.id === currentOptionId) {
        return {
          ...option,
          voteCount: Math.max(0, option.voteCount - 1),
          viewerHasVoted: false,
        };
      }

      if (option.id === nextOptionId) {
        return {
          ...option,
          voteCount: option.voteCount + 1,
          viewerHasVoted: true,
        };
      }

      return {
        ...option,
        viewerHasVoted: false,
      };
    }),
  } satisfies QnaPollItem;
}

function updatePollCollection(
  polls: QnaPollItem[] | undefined,
  pollId: string,
  nextOptionId: string
) {
  if (!polls) {
    return polls;
  }

  return polls.map((poll) =>
    poll.id === pollId ? applyOptimisticPollVote(poll, nextOptionId) ?? poll : poll
  );
}

export function useQnaActions() {
  const queryClient = useQueryClient();
  const { data: identity } = useGetIdentity<AppIdentity>();

  const createQuestionMutation = useMutation({
    mutationFn: ({ content, isAnonymous }: { content: string; isAnonymous: boolean }) =>
      createQnaQuestion({
        authorId: identity?.id,
        content,
        isAnonymous,
      }),
    onSuccess: async (questionId) => {
      void trackQuestionCreated(questionId);
      await queryClient.invalidateQueries({ queryKey: qnaKeys.feed });
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: ({
      questionId,
      content,
      parentReplyId,
      depth,
    }: {
      questionId: string;
      content: string;
      parentReplyId: string | null;
      depth: number;
    }) => {
      if (!identity?.id) {
        throw new Error("Must be signed in to reply");
      }

      return createQnaReply({
        questionId,
        authorId: identity.id,
        content,
        parentReplyId,
        depth,
      });
    },
    onMutate: async (variables) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: qnaKeys.feed }),
        queryClient.cancelQueries({ queryKey: qnaKeys.detail(variables.questionId) }),
        queryClient.cancelQueries({ queryKey: qnaKeys.replies(variables.questionId) }),
      ]);

      const previousFeed = queryClient.getQueryData<QnaQuestionItem[]>(qnaKeys.feed);
      const previousDetail = queryClient.getQueryData<QnaQuestionItem | null>(
        qnaKeys.detail(variables.questionId)
      );
      const previousReplies = queryClient.getQueryData<QnaReplyNode[]>(
        qnaKeys.replies(variables.questionId)
      );

      const optimisticReply: QnaReplyNode = {
        id: `optimistic-${Date.now()}`,
        content: variables.content.trim(),
        createdAt: new Date().toISOString(),
        parentReplyId: variables.parentReplyId,
        depth: variables.depth,
        author: {
          id: identity?.id ?? null,
          displayName: identity?.displayName ?? identity?.email ?? "You",
          avatarUrl: identity?.avatarUrl ?? null,
        },
        children: [],
      };

      queryClient.setQueryData<QnaReplyNode[]>(
        qnaKeys.replies(variables.questionId),
        (current) => updateReplyTree(current, variables.parentReplyId, optimisticReply)
      );

      queryClient.setQueryData<QnaQuestionItem[]>(
        qnaKeys.feed,
        (current) =>
          updateQuestionCollection(current, variables.questionId, (question) => ({
            ...question,
            replyCount: question.replyCount + 1,
            previewReplies:
              variables.parentReplyId || question.previewReplies.length >= 2
                ? question.previewReplies
                : [
                    ...question.previewReplies,
                    {
                      id: optimisticReply.id,
                      content: optimisticReply.content,
                      createdAt: optimisticReply.createdAt,
                      author: optimisticReply.author,
                    },
                  ],
          }))
      );

      queryClient.setQueryData<QnaQuestionItem | null>(
        qnaKeys.detail(variables.questionId),
        (current) =>
          current
            ? {
                ...current,
                replyCount: current.replyCount + 1,
              }
            : current
      );

      return {
        previousDetail,
        previousFeed,
        previousReplies,
        questionId: variables.questionId,
      };
    },
    onError: (_error, variables, context) => {
      if (!context) {
        return;
      }

      queryClient.setQueryData(qnaKeys.feed, context.previousFeed);
      queryClient.setQueryData(qnaKeys.detail(variables.questionId), context.previousDetail);
      queryClient.setQueryData(qnaKeys.replies(variables.questionId), context.previousReplies);
    },
    onSettled: async (_data, _error, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qnaKeys.feed }),
        queryClient.invalidateQueries({ queryKey: qnaKeys.detail(variables.questionId) }),
        queryClient.invalidateQueries({ queryKey: qnaKeys.replies(variables.questionId) }),
      ]);
    },
  });

  const toggleLikeMutation = useMutation({
    mutationFn: ({
      questionId,
      shouldLike,
    }: {
      questionId: string;
      shouldLike: boolean;
    }) => {
      if (!identity?.id) {
        throw new Error("Must be signed in to like");
      }

      return toggleQnaQuestionLike({
        questionId,
        shouldLike,
        userId: identity.id,
      });
    },
    onMutate: async (variables) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: qnaKeys.feed }),
        queryClient.cancelQueries({ queryKey: qnaKeys.detail(variables.questionId) }),
      ]);

      const previousFeed = queryClient.getQueryData<QnaQuestionItem[]>(qnaKeys.feed);
      const previousDetail = queryClient.getQueryData<QnaQuestionItem | null>(
        qnaKeys.detail(variables.questionId)
      );

      const applyLikeState = (question: QnaQuestionItem) => ({
        ...question,
        viewerHasLiked: variables.shouldLike,
        likeCount: Math.max(0, question.likeCount + (variables.shouldLike ? 1 : -1)),
      });

      queryClient.setQueryData<QnaQuestionItem[]>(
        qnaKeys.feed,
        (current) => updateQuestionCollection(current, variables.questionId, applyLikeState)
      );
      queryClient.setQueryData<QnaQuestionItem | null>(
        qnaKeys.detail(variables.questionId),
        (current) => (current ? applyLikeState(current) : current)
      );

      return {
        previousDetail,
        previousFeed,
        questionId: variables.questionId,
      };
    },
    onError: (_error, variables, context) => {
      if (!context) {
        return;
      }

      queryClient.setQueryData(qnaKeys.feed, context.previousFeed);
      queryClient.setQueryData(qnaKeys.detail(variables.questionId), context.previousDetail);
    },
    onSettled: async (_data, _error, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qnaKeys.feed }),
        queryClient.invalidateQueries({ queryKey: qnaKeys.detail(variables.questionId) }),
      ]);
    },
  });

  const votePollMutation = useMutation({
    mutationFn: ({
      currentOptionId,
      optionId,
      optionIds,
    }: {
      currentOptionId: string | null;
      optionId: string;
      optionIds: string[];
      pollId: string;
    }) => {
      if (!identity?.id) {
        throw new Error("Must be signed in to vote");
      }

      return voteQnaPoll({
        currentOptionId,
        optionId,
        optionIds,
        userId: identity.id,
      });
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: qnaKeys.polls });

      const previousPolls = queryClient.getQueryData<QnaPollItem[]>(qnaKeys.polls);

      queryClient.setQueryData<QnaPollItem[]>(
        qnaKeys.polls,
        (current) => updatePollCollection(current, variables.pollId, variables.optionId) ?? []
      );

      return { previousPolls };
    },
    onError: (_error, _variables, context) => {
      if (!context) {
        return;
      }

      queryClient.setQueryData(qnaKeys.polls, context.previousPolls);
    },
    onSuccess: (_selectedOptionId, variables) => {
      void trackPollVoted(variables.pollId);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: qnaKeys.polls });
    },
  });

  return {
    identity,
    isSubmittingQuestion: createQuestionMutation.isPending,
    isSubmittingReply: createReplyMutation.isPending,
    isTogglingLike: toggleLikeMutation.isPending,
    isVotingPoll: votePollMutation.isPending,
    submitQuestion: async (content: string, isAnonymous: boolean) =>
      createQuestionMutation.mutateAsync({ content, isAnonymous }),
    submitReply: async (
      questionId: string,
      content: string,
      parentReplyId: string | null,
      depth: number
    ) =>
      createReplyMutation.mutateAsync({
        questionId,
        content,
        parentReplyId,
        depth,
      }),
    toggleLike: async (questionId: string, currentlyLiked: boolean) =>
      toggleLikeMutation.mutateAsync({
        questionId,
        shouldLike: !currentlyLiked,
      }),
    votePoll: async (poll: QnaPollItem, optionId: string) =>
      votePollMutation.mutateAsync({
        pollId: poll.id,
        optionId,
        optionIds: poll.options.map((option) => option.id),
        currentOptionId: poll.viewerVoteOptionId,
      }),
  };
}
