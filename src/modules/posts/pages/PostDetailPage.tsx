import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { useAnalyticsScrollBuckets, useAnalyticsSectionVisibility } from "@/analytics/analytics-content-tracking";
import { PresenceWidget } from "@/components/common/presence-widget";
import { PostCard } from "@/modules/posts/components/PostCard";
import { usePostDetail } from "@/modules/posts/hooks/usePosts";

function DetailLoadingState() {
  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-[720px] space-y-4">
        <div className="h-10 w-32 rounded-full bg-accent/70" />
        <div className="rounded-[2rem] border border-border/60 bg-card/70 p-6">
          <div className="flex gap-4">
            <div className="h-10 w-10 rounded-full bg-accent/80" />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="h-4 w-40 rounded-full bg-accent/80" />
              <div className="h-4 w-full rounded-full bg-accent/60" />
              <div className="h-4 w-4/5 rounded-full bg-accent/60" />
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

function DetailEmptyState({ label }: { label: string }) {
  const { t } = useTranslation("errors");
  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-[720px] rounded-[1.75rem] border border-border/60 bg-card p-8 text-center">
        <p className="text-lg font-semibold text-foreground">{label}</p>
        <Button asChild className="mt-6 rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
          <Link to="/dashboard">{t("backToFeed")}</Link>
        </Button>
      </div>
    </PageContainer>
  );
}

export function PostDetailPage() {
  const { t } = useTranslation("errors");
  const { postId = "" } = useParams();
  const postQuery = usePostDetail(postId);
  const contentKind = postQuery.data?.postType === "announcement" ? "announcement" : "post";
  const trackingEnabled = Boolean(postId) && !postQuery.isLoading && Boolean(postQuery.data);
  const detailSectionRef = useAnalyticsSectionVisibility({
    contentId: postId || null,
    contentKind,
    enabled: trackingEnabled,
    sectionKey: "post_detail",
  });

  useAnalyticsScrollBuckets({
    contentId: postId || null,
    contentKind,
    enabled: trackingEnabled,
  });

  if (!postId) {
    return <DetailEmptyState label={t("postNotFound")} />;
  }

  if (postQuery.isLoading) {
    return <DetailLoadingState />;
  }

  if (postQuery.error) {
    return <DetailEmptyState label={postQuery.error instanceof Error ? postQuery.error.message : t("postNotFound")} />;
  }

  if (!postQuery.data) {
    return <DetailEmptyState label={t("postNotFound")} />;
  }

  return (
    <PageContainer className="pb-20">
      <div className="mx-auto max-w-[720px] space-y-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Button asChild variant="ghost" className="rounded-full">
            <Link to="/dashboard">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to feed
            </Link>
          </Button>
        </motion.div>

        <PresenceWidget postId={postId} className="mb-2" />

        <motion.section
          ref={detailSectionRef}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
        >
          <PostCard post={postQuery.data} detailMode />
        </motion.section>
      </div>
    </PageContainer>
  );
}
