import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied } from "@/analytics/analytics-service";
import { formatPercent } from "@/modules/admin/analytics/lib/types";

export function AnalyticsContentInterestPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("content_interest");

  if (query.isLoading) {
    return <AnalyticsSurfaceState state="loading" />;
  }

  if (query.isError) {
    return <AnalyticsSurfaceState state="error" message={query.error instanceof Error ? query.error.message : null} />;
  }

  if (!query.data?.configured) {
    return <AnalyticsSurfaceState state="not-configured" message={query.data?.meta.message ?? null} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Content Interest"
        description="Rank guide sections and announcements by open behavior and downstream action."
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
              <th className="px-4 py-3">Content</th>
              <th className="px-4 py-3">Kind</th>
              <th className="px-4 py-3">Unique opens</th>
              <th className="px-4 py-3">Repeat opens</th>
              <th className="px-4 py-3">Open rate</th>
              <th className="px-4 py-3">Downstream</th>
              <th className="px-4 py-3">Score</th>
            </tr>
          </thead>
          <tbody>
            {query.data.data.content.map((row) => (
              <tr key={row.id} className="border-t border-border/60">
                <td className="px-4 py-3 font-medium text-foreground">{row.title}</td>
                <td className="px-4 py-3 text-foreground/85">{row.kind}</td>
                <td className="px-4 py-3 text-foreground/85">{row.uniqueOpens}</td>
                <td className="px-4 py-3 text-foreground/85">{row.repeatOpens}</td>
                <td className="px-4 py-3 text-foreground/85">{formatPercent(row.openRate)}</td>
                <td className="px-4 py-3 text-foreground/85">{formatPercent(row.downstreamActionRate)}</td>
                <td className="px-4 py-3 text-foreground">{Math.round(row.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
