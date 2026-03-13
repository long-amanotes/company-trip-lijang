import { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Clock3,
  ExternalLink,
  Eye,
  MapPinned,
  Search,
  TriangleAlert,
} from "lucide-react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminPagination } from "@/modules/admin/shared/AdminPagination";
import { AnalyticsSurfaceState } from "@/modules/admin/analytics/components/AnalyticsSurfaceState";
import { useAnalyticsReport } from "@/modules/admin/analytics/hooks/useAnalyticsReport";
import { trackAnalyticsFilterApplied, trackReplayOpened } from "@/analytics/analytics-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/common/user-avatar";
import { cn } from "@/lib/utils";
import { formatDurationMs, type AnalyticsSessionUser } from "@/modules/admin/analytics/lib/types";

type RangeKey = "24h" | "7d" | "30d";

const rangeOptions: Array<{ label: string; value: RangeKey }> = [
  { label: "Last 24h", value: "24h" },
  { label: "Last 7d", value: "7d" },
  { label: "Last 30d", value: "30d" },
];

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function HealthBar({ score }: { score: number }) {
  const tone = score >= 80
    ? { bar: "bg-emerald-500", text: "text-emerald-400" }
    : score >= 55
      ? { bar: "bg-amber-500", text: "text-amber-400" }
      : { bar: "bg-red-500", text: "text-red-400" };

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-accent/70">
        <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${score}%` }} />
      </div>
      <span className={cn("text-xs font-semibold", tone.text)}>{score}</span>
    </div>
  );
}

function SessionFilterButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-primary/40 bg-primary/[0.14] text-foreground"
          : "border-border/70 bg-card/70 text-muted-foreground hover:bg-accent/70 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function SessionUserButton({
  onClick,
  user,
}: {
  onClick: () => void;
  user: AnalyticsSessionUser;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
    >
      <UserAvatar
        avatarUrl={user.avatarUrl}
        name={user.label}
        fallbackSeed={user.userId ?? user.label}
        className="h-8 w-8 text-xs ring-white/10"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{user.label}</p>
        <p className="truncate typography-metadata text-muted-foreground">
          {user.currentPagePath ?? (user.isGuest ? "Guest session" : user.email ?? "Authenticated user")}
        </p>
      </div>
    </button>
  );
}

function SessionUserDrawer({
  onClose,
  user,
}: {
  onClose: () => void;
  user: AnalyticsSessionUser | null;
}) {
  if (!user) {
    return null;
  }

  return (
    <AdminDrawer open={Boolean(user)} onClose={onClose} title="Session User" size="default" variant="detail">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <UserAvatar
            avatarUrl={user.avatarUrl}
            name={user.label}
            fallbackSeed={user.userId ?? user.label}
            className="h-12 w-12 text-sm ring-white/10"
          />
          <div>
            <p className="text-base font-semibold text-foreground">{user.label}</p>
            <p className="text-xs text-muted-foreground">{user.email ?? "Anonymous browser session"}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
            <p className="typography-metadata uppercase tracking-[0.18em] text-muted-foreground">Identity</p>
            <p className="mt-2 text-sm text-foreground/90">{user.isGuest ? "Guest" : "Authenticated"}</p>
            <p className="mt-1 break-all text-xs text-muted-foreground">{user.userId ?? "No profile id"}</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
            <p className="typography-metadata uppercase tracking-[0.18em] text-muted-foreground">Presence</p>
            <p className="mt-2 text-sm text-foreground/90">{user.isLive ? "Live now" : "Offline"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {user.lastSeenAt ? `Last seen ${formatTimestamp(user.lastSeenAt)}` : "No active presence"}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card/70 p-4">
          <div className="flex items-center gap-2 text-foreground">
            <MapPinned className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Current location</p>
          </div>
          <p className="mt-3 text-sm text-foreground/85">{user.currentPageLabel ?? "No active page label"}</p>
          <p className="mt-1 break-all text-xs text-muted-foreground">{user.currentPagePath ?? "No active page path"}</p>
        </div>
      </div>
    </AdminDrawer>
  );
}

export function AnalyticsSessionExplorerV2Page() {
  const { query, rangeKey, setFilters, setRangeKey } = useAnalyticsReport("sessions_v2", { defaultRangeKey: "24h" });
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<AnalyticsSessionUser | null>(null);
  const [search, setSearch] = useState("");
  const [frictionOnly, setFrictionOnly] = useState(false);
  const [replayOnly, setReplayOnly] = useState(false);
  const [liveOnly, setLiveOnly] = useState(false);
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    startTransition(() => setPage(1));
  }, [deferredSearch, frictionOnly, liveOnly, rangeKey, replayOnly]);

  useEffect(() => {
    setFilters({
      frictionOnly,
      liveOnly,
      page,
      query: deferredSearch || null,
      replayOnly,
      sessionId: selectedSessionId,
    });
  }, [deferredSearch, frictionOnly, liveOnly, page, replayOnly, selectedSessionId, setFilters]);

  const report = query.data?.data;
  const sessions = report?.sessions ?? [];

  useEffect(() => {
    if (!sessions.some((session) => session.id === selectedSessionId)) {
      const nextSessionId = report?.selectedSession?.id ?? sessions[0]?.id ?? null;
      setSelectedSessionId(nextSessionId);
    }
  }, [report?.selectedSession?.id, selectedSessionId, sessions]);

  const selectedSession = report?.selectedSession ?? null;
  const selectedRow = useMemo(
    () => sessions.find((session) => session.id === selectedSessionId) ?? sessions[0] ?? null,
    [selectedSessionId, sessions],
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
    <>
      <div className="space-y-6">
        <AdminPageHeader
          title="Session Explorer V2"
          description="Supabase-backed session explorer with funnel context, content movement, and current live location."
        >
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/80" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  void trackAnalyticsFilterApplied("sessions_v2_search");
                }}
                placeholder="Search session id, user, or path..."
                className="border-border/70 bg-card/70 pl-9 text-foreground/90 placeholder:text-muted-foreground/80 focus-visible:ring-primary/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {rangeOptions.map((option) => (
                <SessionFilterButton
                  key={option.value}
                  active={rangeKey === option.value}
                  onClick={() => {
                    setRangeKey(option.value);
                    void trackAnalyticsFilterApplied("sessions_v2_range");
                  }}
                >
                  {option.label}
                </SessionFilterButton>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SessionFilterButton
              active={frictionOnly}
              onClick={() => {
                setFrictionOnly((value) => !value);
                void trackAnalyticsFilterApplied("sessions_v2_friction");
              }}
            >
              Friction only
            </SessionFilterButton>
            <SessionFilterButton
              active={replayOnly}
              onClick={() => {
                setReplayOnly((value) => !value);
                void trackAnalyticsFilterApplied("sessions_v2_replay");
              }}
            >
              Replay only
            </SessionFilterButton>
            <SessionFilterButton
              active={liveOnly}
              onClick={() => {
                setLiveOnly((value) => !value);
                void trackAnalyticsFilterApplied("sessions_v2_live");
              }}
            >
              Live only
            </SessionFilterButton>
          </div>
        </AdminPageHeader>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.35fr]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Conversion Funnels</CardTitle>
                <CardDescription>Default funnels computed from the mirrored Supabase session stream.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {report?.funnels.map((funnel) => (
                  <div key={funnel.id} className="rounded-2xl border border-border/70 bg-card/60 p-4">
                    {/* Keep completion summary stable across browser targets. */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{funnel.name}</p>
                        <p className="text-xs text-muted-foreground">{Math.round(funnel.successRate * 100)}% success</p>
                      </div>
                      <span className="rounded-full bg-emerald-500/10 px-2 py-1 typography-label font-semibold uppercase tracking-[0.18em] text-emerald-400">
                        {funnel.steps[funnel.steps.length - 1]?.count ?? 0} completed
                      </span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {funnel.steps.map((step, index) => (
                        <div key={`${funnel.id}:${step.label}`} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-foreground/90">{index + 1}. {step.label}</span>
                            <span className="text-muted-foreground">{step.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-accent/60">
                            <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max(step.conversionRate * 100, 4)}%` }} />
                          </div>
                          {index > 0 && (
                            <p className="typography-metadata text-red-400">
                              {Math.round(step.dropOffRate * 100)}% drop-off from previous step
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Selected Session</CardTitle>
                <CardDescription>{selectedRow?.summary ?? "Choose a session from the explorer."}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock3 className="h-4 w-4" />
                    <span className="text-xs uppercase tracking-[0.18em]">Duration</span>
                  </div>
                  <p className="mt-3 text-lg font-semibold text-foreground">
                    {selectedRow ? formatDurationMs(selectedRow.durationMs) : "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Activity className="h-4 w-4" />
                    <span className="text-xs uppercase tracking-[0.18em]">Events</span>
                  </div>
                  <p className="mt-3 text-lg font-semibold text-foreground">{selectedRow?.eventCount ?? 0}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-foreground">Session Explorer</CardTitle>
                    <CardDescription>Searchable table of session health, entry paths, and live viewers.</CardDescription>
                  </div>
                  <div className="rounded-full border border-border/70 bg-card/70 px-3 py-1.5 text-xs text-muted-foreground">
                    {report?.totalCount ?? 0} sessions
                  </div>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto p-0">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-border/70 bg-card/50 text-muted-foreground">
                    <tr>
                      <th className="px-6 py-4 typography-metadata uppercase tracking-[0.2em]">Session</th>
                      <th className="px-6 py-4 typography-metadata uppercase tracking-[0.2em]">User</th>
                      <th className="px-6 py-4 typography-metadata uppercase tracking-[0.2em]">Entry path</th>
                      <th className="px-6 py-4 typography-metadata uppercase tracking-[0.2em]">Duration</th>
                      <th className="px-6 py-4 typography-metadata uppercase tracking-[0.2em]">Events</th>
                      <th className="px-6 py-4 typography-metadata uppercase tracking-[0.2em]">Health</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session) => {
                      const isSelected = session.id === selectedSession?.id;
                      return (
                        <tr
                          key={session.id}
                          className={cn(
                            "cursor-pointer border-b border-border/60 transition-colors hover:bg-card/70",
                            isSelected && "bg-primary/[0.08]",
                          )}
                          onClick={() => setSelectedSessionId(session.id)}
                        >
                          <td className="px-6 py-4 align-top">
                            <p className="font-mono text-xs text-muted-foreground">{session.id}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {session.user.isLive && (
                                <span className="rounded-full bg-emerald-500/10 px-2 py-1 typography-label font-semibold uppercase tracking-[0.16em] text-emerald-400">
                                  Live
                                </span>
                              )}
                              {session.frictionTags.map((tag) => (
                                <span
                                  key={`${session.id}:${tag}`}
                                  className={cn(
                                    "rounded-full px-2 py-1 typography-label font-semibold uppercase tracking-[0.16em]",
                                    tag === "error" && "bg-red-500/10 text-red-400",
                                    tag === "rage_click" && "bg-amber-500/10 text-amber-400",
                                    tag === "low_quality" && "bg-muted/70 text-foreground/85",
                                  )}
                                >
                                  {tag.replaceAll("_", " ")}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 align-top">
                            <SessionUserButton user={session.user} onClick={() => setSelectedUser(session.user)} />
                          </td>
                          <td className="px-6 py-4 align-top">
                            <p className="text-sm text-foreground">{session.entryPath}</p>
                            <p className="mt-1 typography-metadata text-muted-foreground">Now: {session.user.currentPagePath ?? session.lastPath}</p>
                          </td>
                          <td className="px-6 py-4 align-top text-sm text-foreground/85">{formatDurationMs(session.durationMs)}</td>
                          <td className="px-6 py-4 align-top text-sm text-foreground/85">{session.eventCount}</td>
                          <td className="px-6 py-4 align-top">
                            <HealthBar score={session.healthScore} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <AdminPagination
                  totalCount={report?.totalCount ?? 0}
                  page={report?.page ?? 1}
                  pageSize={report?.pageSize ?? 10}
                  onPageChange={setPage}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-foreground">Session Timeline</CardTitle>
                    <CardDescription>
                      {selectedSession ? `${selectedSession.id} • ${selectedSession.user.label}` : "Select a session to inspect its path."}
                    </CardDescription>
                  </div>
                  {selectedSession?.hasReplay && selectedSession.replayUrl && (
                    <Button
                      asChild
                      className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => void trackReplayOpened(selectedSession.id)}
                    >
                      <a href={selectedSession.replayUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open replay
                      </a>
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!selectedSession && (
                  <p className="text-sm text-muted-foreground">No session selected.</p>
                )}

                {selectedSession?.steps.map((step) => (
                  <div key={step.id} className="relative rounded-2xl border border-border/70 bg-card/60 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs",
                              step.severity === "critical" && "border-red-500/20 bg-red-500/10 text-red-400",
                              step.severity === "warning" && "border-amber-500/20 bg-amber-500/10 text-amber-400",
                              step.severity === "normal" && "border-border/70 bg-card/70 text-foreground/85",
                            )}
                          >
                            {step.severity === "critical" ? <TriangleAlert className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{step.eventName.replaceAll("_", " ")}</p>
                            <p className="text-xs text-muted-foreground">{formatTimestamp(step.timestamp)}</p>
                          </div>
                        </div>
                        <p className="text-sm text-foreground/90">{step.pagePath}</p>
                        {step.detail && <p className="text-xs text-muted-foreground">{step.detail}</p>}
                        <div className="flex flex-wrap gap-2">
                          {step.contentKind && step.contentId && (
                            <span className="rounded-full bg-accent/60 px-2 py-1 typography-label uppercase tracking-[0.14em] text-muted-foreground">
                              {step.contentKind}:{step.contentId}
                            </span>
                          )}
                          {step.sectionKey && (
                            <span className="rounded-full bg-accent/60 px-2 py-1 typography-label uppercase tracking-[0.14em] text-muted-foreground">
                              section {step.sectionKey}
                            </span>
                          )}
                          {step.scrollBucket && (
                            <span className="rounded-full bg-accent/60 px-2 py-1 typography-label uppercase tracking-[0.14em] text-muted-foreground">
                              scroll {step.scrollBucket}%
                            </span>
                          )}
                          {step.clickTarget && (
                            <span className="rounded-full bg-accent/60 px-2 py-1 typography-label uppercase tracking-[0.14em] text-muted-foreground">
                              click {step.clickTarget}
                            </span>
                          )}
                        </div>
                      </div>
                      {step.durationMs ? (
                        <span className="text-xs text-muted-foreground">{formatDurationMs(step.durationMs)}</span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <SessionUserDrawer user={selectedUser} onClose={() => setSelectedUser(null)} />
    </>
  );
}
