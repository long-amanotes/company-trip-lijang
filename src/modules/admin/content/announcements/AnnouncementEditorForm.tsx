import { Loader2, Trash2 } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminContentEditorToolbar } from "@/modules/admin/shared/AdminContentEditorToolbar";
import { useAnnouncementMentions } from "@/modules/posts/hooks/usePosts";
import { extractAnnouncementMentions } from "@/modules/posts/lib/announcement-utils";
import type { PostFormValues } from "@/modules/posts/types/post.types";

interface AnnouncementEditorFormProps {
  canDelete: boolean;
  errorMessage: string | null;
  hideActions?: boolean;
  hideIntro?: boolean;
  isDeleting: boolean;
  isSaving: boolean;
  onChange: (nextValue: PostFormValues) => void;
  onDelete: () => void;
  onSubmit: () => void;
  value: PostFormValues;
}

export function AnnouncementEditorForm({
  canDelete,
  errorMessage,
  hideActions = false,
  hideIntro = false,
  isDeleting,
  isSaving,
  onChange,
  onDelete,
  onSubmit,
  value
}: AnnouncementEditorFormProps) {
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);
  const mentionDirectoryQuery = useAnnouncementMentions();
  const mentionDirectory = mentionDirectoryQuery.data ?? [];
  const mentions = extractAnnouncementMentions(`${value.title}\n${value.content}`, mentionDirectory);

  return (
    <div className="space-y-5 p-5 md:p-6">
      {!hideIntro && (
        <div className="space-y-2">
          <p className="typography-label text-muted-foreground/80">Announcement canvas</p>
          <div>
            <h3 className="text-2xl font-semibold text-foreground">
              {value.id ? "Edit announcement" : "Create announcement"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep Slack-style mrkdwn intact while managing severity, visibility, and landing-page pin rules.
            </p>
          </div>
        </div>
      )}

      <section className="grid gap-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Author email</span>
          <Input value={value.authorEmail} onChange={(event) => onChange({ ...value, authorEmail: event.target.value })} placeholder="ha.nguyen@amanotes.com" />
        </label>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Published at</span>
          <Input type="datetime-local" value={value.publishedAt} onChange={(event) => onChange({ ...value, publishedAt: event.target.value })} />
        </label>
      </section>

      <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Title</span>
          <Input value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} placeholder="[Announcement title]" />
        </label>

        <div className="grid gap-2 text-sm">
          <label htmlFor="announcement-content" className="font-medium text-foreground">
            Raw Slack mrkdwn
          </label>
          <AdminContentEditorToolbar
            mode="mrkdwn"
            textareaRef={contentTextareaRef}
            value={value.content}
            onChange={(nextContent) => onChange({ ...value, content: nextContent, contentRichText: null })}
          />
          <Textarea
            id="announcement-content"
            ref={contentTextareaRef}
            rows={14}
            value={value.content}
            onChange={(event) => onChange({ ...value, content: event.target.value, contentRichText: null })}
            placeholder="Paste or edit the announcement body in Slack-style mrkdwn"
          />
        </div>
      </section>

      <section className="rounded-[1.25rem] border border-border/70 bg-card/65 px-4 py-4">
        <p className="typography-label font-semibold uppercase tracking-[0.16em] text-muted-foreground">Available mention aliases</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {mentionDirectory.length > 0 ? (
            mentionDirectory.map((entry) => (
              <span key={entry.id} className="rounded-full border border-border bg-background/88 px-2.5 py-1 text-xs text-foreground/85">
                @{entry.handle}
              </span>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">No mention aliases configured yet.</span>
          )}
        </div>
      </section>

      <section className="grid gap-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 md:grid-cols-3">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Severity</span>
          <select
            className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
            value={value.announcementSeverity}
            onChange={(event) => onChange({ ...value, announcementSeverity: event.target.value as PostFormValues["announcementSeverity"] })}
          >
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </label>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Status</span>
          <select
            className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
            value={value.status}
            onChange={(event) => onChange({ ...value, status: event.target.value as PostFormValues["status"] })}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </label>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Pin priority</span>
          <Input type="number" min={0} value={value.pinPriority} onChange={(event) => onChange({ ...value, pinPriority: Number(event.target.value || 0) })} />
        </label>
      </section>

      <section className="grid gap-3 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 md:grid-cols-2">
        <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/88 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={value.isPinned}
            onChange={(event) => onChange({ ...value, isPinned: event.target.checked })}
          />
          <span className="font-medium text-foreground">Pinned announcement</span>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/88 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={value.visibility !== "admin"}
            disabled
            readOnly
          />
          <span className="font-medium text-foreground">Published non-admin announcements show on public landing automatically (max 3)</span>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/88 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={value.preserveOriginalAuthor}
            onChange={(event) => onChange({ ...value, preserveOriginalAuthor: event.target.checked })}
          />
          <span className="font-medium text-foreground">Preserve original author attribution</span>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/88 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={value.visibility === "admin"}
            onChange={(event) => onChange({ ...value, visibility: event.target.checked ? "admin" : "authenticated" })}
          />
          <span className="font-medium text-foreground">Admin-only post visibility</span>
        </label>
      </section>

      <section className="rounded-[1.25rem] border border-border/70 bg-card/65 px-4 py-4">
        <p className="typography-label font-semibold uppercase tracking-[0.16em] text-muted-foreground">Normalized mentions</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {mentions.length > 0 ? (
            mentions.map((mention) => (
              <span key={mention} className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                {mention}
              </span>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">No mentions detected yet.</span>
          )}
        </div>
      </section>

      {errorMessage && <p className="text-sm text-rose-700">{errorMessage}</p>}

      {!hideActions && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.4rem] border border-border/70 bg-card/65 p-4">
          <Button variant="outline" size="sm" onClick={onDelete} disabled={!canDelete || isDeleting}>
            {isDeleting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
            Delete
          </Button>
          <Button size="sm" onClick={onSubmit} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            {value.id ? "Save changes" : "Create announcement"}
          </Button>
        </div>
      )}
    </div>
  );
}
