import { useState } from "react";
import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied, trackPathNodeSelected } from "@/analytics/analytics-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPercent } from "@/modules/admin/analytics/lib/types";

export function AnalyticsPathExplorerPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("paths");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (query.isLoading) {
    return <AnalyticsSurfaceState state="loading" />;
  }

  if (query.isError) {
    return <AnalyticsSurfaceState state="error" message={query.error instanceof Error ? query.error.message : null} />;
  }

  if (!query.data?.configured) {
    return <AnalyticsSurfaceState state="not-configured" message={query.data?.meta.message ?? null} />;
  }

  const rows = query.data.data.paths;
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0] ?? null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Path Explorer"
        description="Top transitions, entry/exit patterns, and next-step distribution across trip modules."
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

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-white">Transitions</CardTitle>
            <CardDescription>Click a transition to inspect next-step distribution.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {rows.map((row) => (
              <button
                key={row.id}
                type="button"
                className="w-full rounded-2xl border border-white/8 bg-white/[0.02] p-4 text-left transition-colors hover:bg-white/[0.05]"
                onClick={() => {
                  setSelectedId(row.id);
                  void trackPathNodeSelected(row.id);
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-white">
                    {row.source} to {row.destination}
                  </p>
                  <span className="text-sm text-slate-400">{row.count}</span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{formatPercent(row.conversionRate)} conversion</p>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white">Next-step distribution</CardTitle>
            <CardDescription>{selected ? `${selected.source} to ${selected.destination}` : "Select a path"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!selected && <p className="text-sm text-slate-500">No path selected.</p>}
            {selected?.nextSteps.map((step) => (
              <div key={step.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>{step.label}</span>
                  <span>{step.count}</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.05]">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(step.share * 100, 4)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
