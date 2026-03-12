import { RefreshCw, Users, Radio } from "lucide-react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminStatCard } from "@/modules/admin/shared/AdminStatCard";
import { ParticipantChip } from "./ParticipantChip";
import { usePresence } from "./hooks/usePresence";

function formatTime(date: Date | null) {
  if (!date) return "—";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function pageLabelDisplay(label: string | null, path: string) {
  if (label) return label;
  return path.replace(/^\//, "").replaceAll("/", " › ") || "Home";
}

export function PresencePage() {
  const { groups, entries, isLoading, lastRefreshed, refresh } = usePresence();

  return (
    <div>
      <AdminPageHeader
        title="Live Presence"
        description="Who is viewing what — updates every 15 seconds"
      >
        <div className="flex items-center gap-4">
          <div className="grid grid-cols-2 gap-3">
            <AdminStatCard title="Active Now" value={entries.length} icon={Users} variant="success" />
            <AdminStatCard title="Pages Viewed" value={groups.length} icon={Radio} />
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/70 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
        {lastRefreshed && (
          <p className="mt-2 typography-metadata text-muted-foreground/80">Last refreshed {formatTime(lastRefreshed)}</p>
        )}
      </AdminPageHeader>

      {isLoading ? (
        <AdminLoadingState variant="cards" />
      ) : groups.length === 0 ? (
        <AdminEmptyState
          icon={Radio}
          title="No active viewers"
          description="No one has been active in the last 90 seconds"
        />
      ) : (
        <div className="space-y-3">
          {groups.map((group) => (
            <div
              key={group.page_path}
              className="rounded-xl border border-border/70 bg-card/60 p-4"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {pageLabelDisplay(group.page_label, group.page_path)}
                  </p>
                  <p className="mt-0.5 typography-metadata text-muted-foreground/80 font-mono truncate">{group.page_path}</p>
                </div>
                <span className="flex-shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 typography-metadata font-semibold text-emerald-400">
                  {group.viewers.length} {group.viewers.length === 1 ? "viewer" : "viewers"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.viewers.map((viewer) => (
                  <ParticipantChip
                    key={viewer.user_id}
                    displayName={viewer.display_name}
                    avatarUrl={viewer.avatar_url}
                    email={viewer.email}
                    userId={viewer.user_id}
                    lastSeenAt={viewer.last_seen_at}
                    size="md"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
