import { useMemo, useState, useEffect } from "react";
import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import { trackAnalyticsFilterApplied, trackReplayOpened } from "@/analytics/analytics-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDurationMs } from "@/modules/admin/analytics/lib/types";

export function AnalyticsSessionExplorerPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("sessions");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const sessions = query.data?.data.sessions ?? [];
  const paginatedSessions = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return sessions.slice(start, start + ADMIN_PAGE_SIZE);
  }, [sessions, page]);

  useEffect(() => {
    setPage(1);
  }, [rangeKey, compare]);

  const selectedSession = useMemo(
    () => sessions.find((session) => session.id === selectedSessionId) ?? sessions[0] ?? null,
    [sessions, selectedSessionId],
  );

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
        title="Session Explorer"
        description="Legacy analytics session view with timeline previews and replay deep links."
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

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Sessions</CardTitle>
            <CardDescription>Click a row to inspect the event timeline and replay availability.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="pb-3 pl-6">Session</th>
                  <th className="pb-3">User</th>
                  <th className="pb-3">Entry</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Events</th>
                  <th className="pb-3">Health</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="cursor-pointer border-t border-border/60 text-foreground/85 hover:bg-card/70"
                    onClick={() => setSelectedSessionId(session.id)}
                  >
                    <td className="py-3 pl-6 font-mono text-xs text-muted-foreground">{session.id}</td>
                    <td className="py-3">{session.userLabel}</td>
                    <td className="py-3">{session.entryPage}</td>
                    <td className="py-3">{formatDurationMs(session.durationMs)}</td>
                    <td className="py-3">{session.eventCount}</td>
                    <td className="py-3">{session.healthScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sessions.length > ADMIN_PAGE_SIZE && (
              <AdminPagination
                totalCount={sessions.length}
                page={page}
                pageSize={ADMIN_PAGE_SIZE}
                onPageChange={setPage}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-foreground">Timeline Preview</CardTitle>
                <CardDescription>{selectedSession?.summary ?? "Select a session to inspect."}</CardDescription>
              </div>
              {selectedSession?.hasReplay && selectedSession.replayUrl && (
                <a
                  href={selectedSession.replayUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  onClick={() => void trackReplayOpened(selectedSession.id)}
                >
                  Open replay
                </a>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedSession?.timeline.map((event) => (
              <div key={event.id} className="rounded-2xl border border-border/60 bg-card/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-foreground">{event.label}</p>
                  <span className="text-xs text-muted-foreground">{event.timestamp}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{event.severity}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
