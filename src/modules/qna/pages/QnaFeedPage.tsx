import { useEffect } from "react";
import { useGetIdentity } from "@refinedev/core";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { trackPollViewed, trackQnaViewed } from "@/analytics/analytics-service";
import { PageContainer } from "@/components/layout/page-container";
import { QnaComposer } from "@/modules/qna/components/QnaComposer";
import { QnaFeedSkeleton } from "@/modules/qna/components/QnaFeedSkeleton";
import { QnaPollCard } from "@/modules/qna/components/QnaPollCard";
import { QnaPollHistorySection } from "@/modules/qna/components/QnaPollHistorySection";
import { QnaQuestionCard } from "@/modules/qna/components/QnaQuestionCard";
import { useQnaActions } from "@/modules/qna/hooks/useQnaActions";
import { useQnaFeed } from "@/modules/qna/hooks/useQnaFeed";
import { useQnaPolls } from "@/modules/qna/hooks/useQnaPoll";
import type { AppIdentity } from "@/types/app";

function QnaEmptyState() {
  const { t } = useTranslation("qna");

  return (
    <div className="px-4 py-16 text-center md:px-5">
      <p className="text-sm font-medium text-foreground">{t("noQuestions")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("noQuestionsSub")}</p>
    </div>
  );
}

export function QnaFeedPage() {
  const { t } = useTranslation(["qna", "errors"]);
  const { data: identity } = useGetIdentity<AppIdentity>();
  const feedQuery = useQnaFeed();
  const pollsQuery = useQnaPolls();
  const [poll, ...pollHistory] = pollsQuery.data ?? [];
  const { isSubmittingQuestion, isTogglingLike, isVotingPoll, submitQuestion, toggleLike, votePoll } =
    useQnaActions();

  useEffect(() => {
    void trackQnaViewed();
  }, []);

  useEffect(() => {
    if (!poll?.id) {
      return;
    }

    void trackPollViewed(poll.id);
  }, [poll?.id]);

  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-[720px] overflow-hidden rounded-[1.75rem] border border-border/60 bg-card">
        <QnaComposer
          identity={identity}
          isPending={isSubmittingQuestion}
          onSubmit={async (content, isAnonymous) => {
            try {
              await submitQuestion(content, isAnonymous);
            } catch {
              toast.error(t("errors:qnaQuestionCreateFailed"));
            }
          }}
        />

        {poll && (
          <QnaPollCard
            poll={poll}
            isPending={isVotingPoll}
            onVote={
              identity?.id
                ? async (optionId) => {
                    try {
                      await votePoll(poll, optionId);
                    } catch {
                      toast.error(t("errors:qnaPollVoteFailed"));
                    }
                  }
                : undefined
            }
          />
        )}

        <QnaPollHistorySection polls={pollHistory} />

        {feedQuery.isLoading ? (
          <QnaFeedSkeleton />
        ) : feedQuery.data && feedQuery.data.length > 0 ? (
          <div>
            {feedQuery.data.map((question) => (
              <QnaQuestionCard
                key={question.id}
                identity={identity}
                isLikePending={isTogglingLike}
                onToggleLike={
                  identity?.id ? () => toggleLike(question.id, question.viewerHasLiked) : undefined
                }
                question={question}
              />
            ))}
          </div>
        ) : (
          <QnaEmptyState />
        )}
      </div>
    </PageContainer>
  );
}
