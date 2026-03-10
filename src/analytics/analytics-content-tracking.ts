import { useEffect, useRef, useState } from "react";
import type { AnalyticsContentKind } from "@/analytics/analytics-events";
import { trackPageSectionViewed, trackScrollDepthReached } from "@/analytics/analytics-service";

const SCROLL_BUCKETS = [25, 50, 75, 100] as const;

type ContentTrackingContext = {
  contentId?: string | null;
  contentKind?: AnalyticsContentKind | null;
  enabled?: boolean;
};

export function useAnalyticsScrollBuckets({
  contentId,
  contentKind,
  enabled = true,
}: ContentTrackingContext) {
  const firedBucketsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    firedBucketsRef.current = new Set();
  }, [contentId, contentKind, enabled]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }

    const handleScroll = () => {
      const documentHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      );
      const scrollableHeight = Math.max(documentHeight - window.innerHeight, 0);
      const progress = scrollableHeight === 0
        ? 100
        : Math.round((window.scrollY / scrollableHeight) * 100);

      for (const bucket of SCROLL_BUCKETS) {
        if (progress < bucket || firedBucketsRef.current.has(bucket)) {
          continue;
        }

        firedBucketsRef.current.add(bucket);
        void trackScrollDepthReached({
          contentId,
          contentKind,
          scrollBucket: bucket,
        });
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [contentId, contentKind, enabled]);
}

export function useAnalyticsSectionVisibility({
  contentId,
  contentKind,
  enabled = true,
  sectionKey,
  threshold = 0.4,
}: ContentTrackingContext & {
  sectionKey: string;
  threshold?: number;
}) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    firedRef.current = false;
  }, [contentId, contentKind, enabled, sectionKey]);

  useEffect(() => {
    if (!enabled || !node || typeof window === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (!visibleEntry || firedRef.current) {
          return;
        }

        firedRef.current = true;
        void trackPageSectionViewed({
          sectionKey,
          contentId,
          contentKind,
        });
        observer.disconnect();
      },
      { threshold },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [contentId, contentKind, enabled, node, sectionKey, threshold]);

  return setNode;
}
