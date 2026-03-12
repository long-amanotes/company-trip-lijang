import { Pin } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FeedPost } from "@/modules/posts/types/post.types";

interface AnnouncementsTableProps {
  announcements: FeedPost[];
  onSelect: (postId: string) => void;
  selectedAnnouncementId: string | null;
}

export function AnnouncementsTable({
  announcements,
  onSelect,
  selectedAnnouncementId
}: AnnouncementsTableProps) {
  return (
    <div className="space-y-3">
      {announcements.map((announcement) => (
        <button
          key={announcement.id}
          type="button"
          onClick={() => onSelect(announcement.id)}
          className={cn(
            "w-full rounded-[1.25rem] border p-4 text-left transition-colors",
            selectedAnnouncementId === announcement.id
              ? "border-primary/40 bg-primary/10"
              : "border-border bg-card/80 hover:bg-accent/70"
          )}
        >
          <div className="flex items-center gap-2 typography-label font-semibold uppercase tracking-[0.18em] text-primary">
            <Pin className={cn("h-3.5 w-3.5", !announcement.isPinned && "opacity-40")} />
            {announcement.announcementSeverity}
            <span className="text-muted-foreground/80">•</span>
            {announcement.visibility === "admin" ? "admin only" : "public teaser auto"}
          </div>
          <p className="mt-2 text-sm font-semibold text-foreground">{announcement.title || "Untitled announcement"}</p>
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{announcement.content}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {announcement.mentions.map((mention) => (
              <span key={mention} className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 typography-metadata text-primary">
                {mention}
              </span>
            ))}
            {announcement.mentions.length === 0 && <span className="text-xs text-muted-foreground">No mentions</span>}
          </div>
          <p className="mt-3 typography-metadata uppercase tracking-[0.16em] text-muted-foreground">
            {announcement.author.email ?? announcement.author.name} • {announcement.status}
          </p>
        </button>
      ))}
    </div>
  );
}
