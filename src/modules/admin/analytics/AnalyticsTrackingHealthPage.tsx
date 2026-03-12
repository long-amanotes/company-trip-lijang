import { useEffect } from "react";
import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsMetricCard } from "@/modules/admin/analytics/components/AnalyticsMetricCard";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied, trackTrackingHealthViewed } from "@/analytics/analytics-service";

export function AnalyticsTrackingHealthPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("tracking_health");

  useEffect(() => {
    void trackTrackingHealthViewed();
  }, []);

  if (query.isLoading) {
    return <AnalyticsSurfaceState state="loading" />;
  }

  if (query.isError) {
    return <AnalyticsSurfaceState state="error" message={query.error instanceof Error ? query.error.message : null} />;
  }

  if (!query.data?.configured) {
    return <AnalyticsSurfaceState state="not-configured" message={query.data?.meta.message ?? null} />;
  }

  const report = query.data.data.summary;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tracking Health"
        description="Event gaps, schema mismatches, duplicate volume, and module-level health score."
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AnalyticsMetricCard title="Health score" value={report.healthScore} />
        <AnalyticsMetricCard title="Event volume" value={report.eventVolume} />
        <AnalyticsMetricCard title="Missing events" value={report.missingEvents} tone={report.missingEvents > 0 ? "warning" : "success"} />
        <AnalyticsMetricCard title="Schema mismatches" value={report.schemaMismatches} tone={report.schemaMismatches > 0 ? "critical" : "success"} />
      </div>

      <div className="rounded-[1.8rem] border border-border bg-card/70 p-6">
        <p className="text-sm text-muted-foreground">Duplicate rate {Math.round(report.duplicateRate * 100)}%</p>
        <div className="mt-4 space-y-3">
          {report.issues.map((issue) => (
            <div key={issue.id} className="rounded-2xl border border-border/60 bg-card/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-foreground">{issue.label}</p>
                <span className="text-sm text-muted-foreground">{issue.count}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Module {issue.moduleName}. Severity {issue.severity}.
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
