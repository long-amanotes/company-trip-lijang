import { useEffect } from "react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsMetricCard } from "@/modules/admin/analytics/components/AnalyticsMetricCard";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { trackAdminAnalyticsDashboardViewed, trackAdminInsightCardOpened, trackAnalyticsFilterApplied } from "@/analytics/analytics-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPercent } from "@/modules/admin/analytics/lib/types";

export function AnalyticsOverviewPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("overview");

  useEffect(() => {
    void trackAdminAnalyticsDashboardViewed();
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

  const report = query.data.data;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Analytics Overview"
        description="Trip-wide engagement, module interest, content performance, and anomaly signals."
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
        {report.kpis.map((kpi) => (
          <button
            key={kpi.id}
            type="button"
            className="text-left"
            onClick={() => void trackAdminInsightCardOpened(kpi.id)}
          >
            <AnalyticsMetricCard caption={kpi.hint} deltaPct={kpi.deltaPct} title={kpi.label} value={kpi.value} />
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Trend</CardTitle>
            <CardDescription>Module viewers over the selected period.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.trend.map((point) => (
              <div key={point.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm text-foreground/85">
                  <span>{point.label}</span>
                  <span>{point.value}</span>
                </div>
                <div className="h-2 rounded-full bg-accent/60">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(point.value, 4)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Alerts</CardTitle>
            <CardDescription>Recent anomalies and tracking health signals.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.alerts.length === 0 && <p className="text-sm text-muted-foreground">No active anomalies for this range.</p>}
            {report.alerts.map((alert) => (
              <div key={alert.id} className="rounded-2xl border border-border/60 bg-card/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-foreground">{alert.label}</p>
                  <span className="rounded-full bg-accent/70 px-2 py-1 typography-metadata uppercase tracking-[0.16em] text-foreground/85">
                    {alert.metric}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{alert.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Module Interest</CardTitle>
            <CardDescription>Weighted score across unique viewers, repeat opens, dwell, and CTA click-through.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {report.moduleInterest.map((row) => (
              <div key={row.moduleName} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{row.moduleName}</span>
                  <span className="text-muted-foreground">{formatPercent(row.interestScore / 100)}</span>
                </div>
                <div className="h-2 rounded-full bg-accent/60">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(row.interestScore, 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Top Paths</CardTitle>
            <CardDescription>Most common route-to-route transitions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.topPaths.map((row) => (
              <div key={row.id} className="rounded-2xl border border-border/60 bg-card/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-foreground">
                    {row.source} to {row.destination}
                  </p>
                  <span className="text-sm text-muted-foreground">{row.count}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{formatPercent(row.conversionRate)} conversion</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">Top Content</CardTitle>
          <CardDescription>Ranked by unique opens, repeat opens, and downstream action rate.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {report.topContent.map((content) => (
            <div key={content.id} className="rounded-2xl border border-border/60 bg-card/60 p-4">
              <p className="typography-metadata uppercase tracking-[0.18em] text-muted-foreground">{content.kind}</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{content.title}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Score {Math.round(content.score)}. Open rate {formatPercent(content.openRate)}. Downstream {formatPercent(content.downstreamActionRate)}.
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
