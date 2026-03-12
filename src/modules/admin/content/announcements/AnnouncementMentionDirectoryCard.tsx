import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnnouncementMentionDirectoryEntry } from "@/modules/posts/types/post.types";

interface AnnouncementMentionDirectoryCardProps {
  entries: AnnouncementMentionDirectoryEntry[];
  loading?: boolean;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onEdit: (entry: AnnouncementMentionDirectoryEntry) => void;
}

export function AnnouncementMentionDirectoryCard({
  entries,
  loading = false,
  onCreate,
  onDelete,
  onEdit
}: AnnouncementMentionDirectoryCardProps) {
  return (
    <Card className="glass-card border-0">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Mention directory</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Admin-managed aliases that render as CTA pills and open org-chart context.</p>
        </div>
        <Button size="sm" onClick={onCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add alias
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="rounded-2xl border border-border bg-card/70 px-4 py-5 text-sm text-muted-foreground">Loading mention aliases...</div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
            No mention aliases yet.
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                      @{entry.handle}
                    </span>
                    <span className="text-sm font-medium text-foreground">{entry.label}</span>
                    <span className="typography-metadata uppercase tracking-[0.14em] text-muted-foreground">{entry.entityType}</span>
                  </div>
                  <p className="mt-2 text-sm text-foreground/85">
                    {entry.entityType === "person"
                      ? entry.profile?.email ?? entry.canonicalEmail ?? "No linked profile"
                      : entry.team?.name ?? "No linked team"}
                  </p>
                  {(entry.slackUserId || entry.slackSubteamId || entry.slackChannelId) && (
                    <div className="mt-2 flex flex-wrap gap-2 typography-metadata text-muted-foreground">
                      {entry.slackUserId && (
                        <span className="rounded-full border border-border bg-card/80 px-2 py-1">Slack user: {entry.slackUserId}</span>
                      )}
                      {entry.slackSubteamId && (
                        <span className="rounded-full border border-border bg-card/80 px-2 py-1">Slack subteam: {entry.slackSubteamId}</span>
                      )}
                      {entry.slackChannelId && (
                        <span className="rounded-full border border-border bg-card/80 px-2 py-1">Slack channel: {entry.slackChannelId}</span>
                      )}
                    </div>
                  )}
                  {(entry.title || entry.summary) && (
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{entry.title ?? entry.summary}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button type="button" variant="ghost" className="h-10 w-10 rounded-full p-0" onClick={() => onEdit(entry)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" className="h-10 w-10 rounded-full p-0 text-rose-400 hover:text-rose-300" onClick={() => onDelete(entry.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
