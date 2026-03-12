import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied, trackFunnelSelected } from "@/analytics/analytics-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPercent } from "@/modules/admin/analytics/lib/types";

export function AnalyticsFunnelsPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("funnels");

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
        title="Funnels"
        description="Custom funnel definitions with step conversion and drop-off rates."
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

      <div className="grid gap-6 xl:grid-cols-2">
        {query.data.data.funnels.map((funnel) => (
          <Card key={funnel.id}>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-foreground">{funnel.name}</CardTitle>
                  <CardDescription>Success rate {formatPercent(funnel.successRate)}</CardDescription>
                </div>
                <button
                  type="button"
                  className="rounded-full bg-accent/60 px-3 py-1 text-xs text-foreground/85 hover:bg-accent/80"
                  onClick={() => void trackFunnelSelected(funnel.id)}
                >
                  Inspect
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {funnel.steps.map((step, index) => (
                <div key={`${funnel.id}-${step.label}`} className="rounded-2xl border border-border/60 bg-card/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-foreground">
                      {index + 1}. {step.label}
                    </p>
                    <span className="text-sm text-muted-foreground">{step.count}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Conversion {formatPercent(step.conversionRate)}. Drop-off {formatPercent(step.dropOffRate)}.
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
