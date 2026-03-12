import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsMetricCard } from "@/modules/admin/analytics/components/AnalyticsMetricCard";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied } from "@/analytics/analytics-service";

export function AnalyticsQnaBehaviorPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("qna_behavior");

  if (query.isLoading) {
    return <AnalyticsSurfaceState state="loading" />;
  }

  if (query.isError) {
    return <AnalyticsSurfaceState state="error" message={query.error instanceof Error ? query.error.message : null} />;
  }

  if (!query.data?.configured) {
    return <AnalyticsSurfaceState state="not-configured" message={query.data?.meta.message ?? null} />;
  }

  const report = query.data.data;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Q&A Behavior"
        description="Viewers, participation, anonymous ratio, and peak usage time for public Q&A."
        actions={
          <AnalyticsFilterToolbar
            compare={compare}
            onCompareChange={(next) => {
              setCompare(next);
              void trackAnalyticsFilterApplied("compare_toggle");
            }}
            onRangeChange={(next) => {
              setRangeKey(next);
              void trackAnalyticsFilterApplied("date_range");
            }}
            rangeKey={rangeKey}
          />
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AnalyticsMetricCard title="Viewers" value={report.viewers} />
        <AnalyticsMetricCard title="Questions created" value={report.questionsCreated} />
        <AnalyticsMetricCard title="Replies created" value={report.repliesCreated} />
        <AnalyticsMetricCard title="Likes" value={report.likes} />
        <AnalyticsMetricCard title="Poll votes" value={report.votes} />
        <AnalyticsMetricCard title="Peak hour" value={report.peakUsageHour} />
      </div>

      <div className="rounded-[1.8rem] border border-border bg-card/70 p-6">
        <p className="typography-metadata font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Anonymous ratio {Math.round(report.anonymousRatio * 100)}%
        </p>
        <div className="mt-4 space-y-3">
          {report.hourlyActivity.map((row) => (
            <div key={row.hour} className="space-y-1">
              <div className="flex items-center justify-between text-sm text-foreground/85">
                <span>{row.hour}</span>
                <span>{row.interactions}</span>
              </div>
              <div className="h-2 rounded-full bg-accent/60">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(row.interactions, 4)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
