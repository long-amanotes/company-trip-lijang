import { useEffect } from "react";
import { useGetIdentity } from "@refinedev/core";
import { ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import { trackQnaViewed } from "@/analytics/analytics-service";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { QnaQuestionCard } from "@/modules/qna/components/QnaQuestionCard";
import { useQnaActions } from "@/modules/qna/hooks/useQnaActions";
import { useQnaQuestionDetail } from "@/modules/qna/hooks/useQnaFeed";
import { useQnaReplies } from "@/modules/qna/hooks/useQnaReplies";
import type { AppIdentity } from "@/types/app";

function QnaDetailEmptyState({ label }: { label: string }) {
  const { t } = useTranslation("qna");

  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-[720px] rounded-[1.6rem] border border-border/60 bg-card p-8 text-center">
        <p className="text-lg font-semibold text-foreground">{label}</p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/qna">{t("backToQna")}</Link>
        </Button>
      </div>
    </PageContainer>
  );
}

export function QnaDetailPage() {
  const { t } = useTranslation(["qna", "errors"]);
  const { questionId = "" } = useParams();
  const { data: identity } = useGetIdentity<AppIdentity>();
  const questionQuery = useQnaQuestionDetail(questionId);
  const repliesQuery = useQnaReplies(questionId || null);
  const { isSubmittingReply, isTogglingLike, submitReply, toggleLike } =
    useQnaActions();

  useEffect(() => {
    void trackQnaViewed();
  }, []);

  if (!questionId) {
    return <QnaDetailEmptyState label={t("errors:qnaNotFound")} />;
  }

  if (questionQuery.isLoading) {
    return (
      <PageContainer className="pb-20">
        <div className="mx-auto max-w-[720px] space-y-4">
          <div className="h-10 w-28 rounded-full bg-muted" />
          <div className="rounded-[1.6rem] border border-border/60 bg-card p-5">
            <div className="flex gap-3">
              <div className="h-10 w-10 rounded-full bg-muted" />
              <div className="min-w-0 flex-1 space-y-3">
                <div className="h-4 w-24 rounded-full bg-muted" />
                <div className="h-4 w-full rounded-full bg-muted/80" />
                <div className="h-4 w-5/6 rounded-full bg-muted/80" />
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (questionQuery.error || !questionQuery.data) {
    return <QnaDetailEmptyState label={t("errors:qnaNotFound")} />;
  }

  const question = questionQuery.data;

  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-[720px] space-y-4">
        <Button asChild variant="ghost" className="rounded-full">
          <Link to="/qna">
            <ChevronLeft className="mr-1 h-4 w-4" />
            {t("backToQna")}
          </Link>
        </Button>

        <QnaQuestionCard
          detailMode
          identity={identity}
          isLikePending={isTogglingLike}
          isSubmittingReply={isSubmittingReply}
          onSubmitReply={(content, parentReplyId, depth) =>
            submitReply(questionId, content, parentReplyId, depth)
          }
          onToggleLike={
            identity?.id
              ? () => toggleLike(questionId, question.viewerHasLiked)
              : undefined
          }
          question={question}
          replies={repliesQuery.data ?? []}
          repliesLoading={repliesQuery.isLoading}
        />
      </div>
    </PageContainer>
  );
}
