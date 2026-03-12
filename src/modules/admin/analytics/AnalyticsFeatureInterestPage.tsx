import { useEffect } from "react";
import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied } from "@/analytics/analytics-service";
import { formatDurationMs, formatPercent } from "@/modules/admin/analytics/lib/types";

export function AnalyticsFeatureInterestPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("feature_interest");

  useEffect(() => {
    document.title = "Feature Interest";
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

  const rows = query.data.data.modules;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Feature Interest"
        description="Compare Flights, Schedule, Q&A, Info, Profile, and Announcements using weighted engagement."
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

      <div className="overflow-hidden rounded-[1.8rem] border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-card/80 text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Unique viewers</th>
              <th className="px-4 py-3">Total opens</th>
              <th className="px-4 py-3">Repeat opens</th>
              <th className="px-4 py-3">Avg dwell</th>
              <th className="px-4 py-3">CTA CTR</th>
              <th className="px-4 py-3">Interest</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.moduleName} className="border-t border-border/60">
                <td className="px-4 py-3 font-medium text-foreground">{row.moduleName}</td>
                <td className="px-4 py-3 text-foreground/85">{row.uniqueViewers}</td>
                <td className="px-4 py-3 text-foreground/85">{row.totalOpens}</td>
                <td className="px-4 py-3 text-foreground/85">{row.repeatOpens}</td>
                <td className="px-4 py-3 text-foreground/85">{formatDurationMs(row.avgDwellMs)}</td>
                <td className="px-4 py-3 text-foreground/85">{formatPercent(row.ctaCtr)}</td>
                <td className="px-4 py-3 text-foreground">{Math.round(row.interestScore)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
