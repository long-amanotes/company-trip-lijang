import { Loader2, Trash2 } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminContentEditorToolbar } from "@/modules/admin/shared/AdminContentEditorToolbar";
import { useAnnouncementMentions } from "@/modules/posts/hooks/usePosts";
import { extractAnnouncementMentions } from "@/modules/posts/lib/announcement-utils";
import type { PostFormValues } from "@/modules/posts/types/post.types";

interface AnnouncementEditorFormProps {
  canDelete: boolean;
  errorMessage: string | null;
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
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle>{value.id ? "Edit announcement" : "Create announcement"}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Author email</span>
            <Input value={value.authorEmail} onChange={(event) => onChange({ ...value, authorEmail: event.target.value })} placeholder="ha.nguyen@amanotes.com" />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Published at</span>
            <Input type="datetime-local" value={value.publishedAt} onChange={(event) => onChange({ ...value, publishedAt: event.target.value })} />
          </label>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-slate-700">Title</span>
          <Input value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} placeholder="[Announcement title]" />
        </label>

        <div className="grid gap-2 text-sm">
          <label htmlFor="announcement-content" className="font-medium text-slate-700">
            Raw Slack mrkdwn
          </label>
          <AdminContentEditorToolbar
            mode="mrkdwn"
            textareaRef={contentTextareaRef}
            value={value.content}
            onChange={(nextContent) => onChange({ ...value, content: nextContent })}
          />
          <Textarea
            id="announcement-content"
            ref={contentTextareaRef}
            rows={14}
            value={value.content}
            onChange={(event) => onChange({ ...value, content: event.target.value })}
            placeholder="Paste or edit the announcement body in Slack-style mrkdwn"
          />
        </div>

        <div className="rounded-[1.25rem] border border-white/10 bg-white/[0.04] px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Available mention aliases</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {mentionDirectory.length > 0 ? (
              mentionDirectory.map((entry) => (
                <span key={entry.id} className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-slate-300">
                  @{entry.handle}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">No mention aliases configured yet.</span>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Severity</span>
            <select
              className="h-10 rounded-xl border border-slate-300 bg-white/80 px-3 text-sm text-slate-900"
              value={value.announcementSeverity}
              onChange={(event) => onChange({ ...value, announcementSeverity: event.target.value as PostFormValues["announcementSeverity"] })}
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Status</span>
            <select
              className="h-10 rounded-xl border border-slate-300 bg-white/80 px-3 text-sm text-slate-900"
              value={value.status}
              onChange={(event) => onChange({ ...value, status: event.target.value as PostFormValues["status"] })}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-slate-700">Pin priority</span>
            <Input type="number" min={0} value={value.pinPriority} onChange={(event) => onChange({ ...value, pinPriority: Number(event.target.value || 0) })} />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.isPinned}
              onChange={(event) =>
                onChange({
                  ...value,
                  isPinned: event.target.checked,
                  publicPreviewEnabled: event.target.checked ? value.publicPreviewEnabled : false
                })
              }
            />
            <span className="font-medium text-slate-700">Pinned announcement</span>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.publicPreviewEnabled}
              disabled={!value.isPinned}
              onChange={(event) => onChange({ ...value, publicPreviewEnabled: event.target.checked })}
            />
            <span className="font-medium text-slate-700">Show title on public landing (single slot)</span>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.preserveOriginalAuthor}
              onChange={(event) => onChange({ ...value, preserveOriginalAuthor: event.target.checked })}
            />
            <span className="font-medium text-slate-700">Preserve original author attribution</span>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.visibility === "admin"}
              onChange={(event) => onChange({ ...value, visibility: event.target.checked ? "admin" : "authenticated" })}
            />
            <span className="font-medium text-slate-700">Admin-only post visibility</span>
          </label>
        </div>

        <div className="rounded-[1.25rem] border border-white/10 bg-white/[0.04] px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Normalized mentions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {mentions.length > 0 ? (
              mentions.map((mention) => (
                <span key={mention} className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {mention}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">No mentions detected yet.</span>
            )}
          </div>
        </div>

        {errorMessage && <p className="text-sm text-rose-700">{errorMessage}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={onDelete} disabled={!canDelete || isDeleting}>
            {isDeleting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
            Delete
          </Button>
          <Button size="sm" onClick={onSubmit} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            {value.id ? "Save changes" : "Create announcement"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
