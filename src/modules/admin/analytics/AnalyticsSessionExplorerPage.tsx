import { useMemo, useState } from "react";
import { AnalyticsFilterToolbar } from "@/modules/admin/analytics/components/AnalyticsFilterToolbar";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { trackAnalyticsFilterApplied, trackReplayOpened } from "@/analytics/analytics-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDurationMs } from "@/modules/admin/analytics/lib/types";

export function AnalyticsSessionExplorerPage() {
  const { compare, query, rangeKey, setCompare, setRangeKey } = useAnalyticsReport("sessions");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const selectedSession = useMemo(
    () => query.data?.data.sessions.find((session) => session.id === selectedSessionId) ?? query.data?.data.sessions[0] ?? null,
    [query.data?.data.sessions, selectedSessionId],
  );

  if (query.isLoading) {
    return <AnalyticsSurfaceState state="loading" />;
  }

  if (!query.data?.configured) {
    return <AnalyticsSurfaceState state="not-configured" message={query.data?.meta.message ?? null} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Session Explorer"
        description="Session quality, event timeline previews, and replay deep links."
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
            <CardTitle className="text-white">Sessions</CardTitle>
            <CardDescription>Click a row to inspect the event timeline and replay availability.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-400">
                <tr>
                  <th className="pb-3">Session</th>
                  <th className="pb-3">User</th>
                  <th className="pb-3">Entry</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Events</th>
                  <th className="pb-3">Health</th>
                </tr>
              </thead>
              <tbody>
                {query.data.data.sessions.map((session) => (
                  <tr
                    key={session.id}
                    className="cursor-pointer border-t border-white/8 text-slate-300 hover:bg-white/[0.03]"
                    onClick={() => setSelectedSessionId(session.id)}
                  >
                    <td className="py-3 font-mono text-xs text-slate-400">{session.id}</td>
                    <td className="py-3">{session.userLabel}</td>
                    <td className="py-3">{session.entryPage}</td>
                    <td className="py-3">{formatDurationMs(session.durationMs)}</td>
                    <td className="py-3">{session.eventCount}</td>
                    <td className="py-3">{session.healthScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-white">Timeline Preview</CardTitle>
                <CardDescription>{selectedSession?.summary ?? "Select a session to inspect."}</CardDescription>
              </div>
              {selectedSession?.hasReplay && selectedSession.replayUrl && (
                <a
                  href={selectedSession.replayUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-white/90"
                  onClick={() => void trackReplayOpened(selectedSession.id)}
                >
                  Open replay
                </a>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedSession?.timeline.map((event) => (
              <div key={event.id} className="rounded-2xl border border-white/8 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-white">{event.label}</p>
                  <span className="text-xs text-slate-400">{event.timestamp}</span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{event.severity}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

