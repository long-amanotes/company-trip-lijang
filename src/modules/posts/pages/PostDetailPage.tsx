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
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="h-10 w-32 rounded-full bg-white/[0.06]" />
        <div className="rounded-[2rem] border border-white/8 bg-white/[0.03] p-6">
          <div className="flex gap-4">
            <div className="h-10 w-10 rounded-full bg-white/[0.08]" />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="h-4 w-40 rounded-full bg-white/[0.08]" />
              <div className="h-4 w-full rounded-full bg-white/[0.05]" />
              <div className="h-4 w-4/5 rounded-full bg-white/[0.05]" />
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
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/8 bg-white/[0.03] p-8 text-center">
        <p className="text-lg font-semibold text-white">{label}</p>
        <Button asChild className="mt-6 rounded-full bg-white text-black hover:bg-white/90">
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
      <div className="mx-auto max-w-3xl space-y-5">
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
