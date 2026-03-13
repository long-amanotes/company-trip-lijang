import { Loader2, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminRichTextEditor } from "@/modules/admin/shared/AdminRichTextEditor";
import type { PostFormValues } from "@/modules/posts/types/post.types";

interface AdminPostFormProps {
  value: PostFormValues;
  onChange: (nextValue: PostFormValues) => void;
  onSubmit: () => void;
  onDelete: () => void;
  canDelete: boolean;
  hideActions?: boolean;
  hideIntro?: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  errorMessage: string | null;
}

export function AdminPostForm({
  value,
  onChange,
  onSubmit,
  onDelete,
  canDelete,
  hideActions = false,
  hideIntro = false,
  isSaving,
  isDeleting,
  errorMessage
}: AdminPostFormProps) {
  const { t } = useTranslation(["forms", "common"]);
  return (
    <div className="space-y-5 p-5 md:p-6">
      {!hideIntro && (
        <div className="space-y-2">
          <p className="typography-label text-muted-foreground/80">Editor canvas</p>
          <div>
            <h3 className="text-2xl font-semibold text-foreground">
              {value.id ? t("common:actions.edit") + " Post" : t("common:actions.create") + " Post"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Shape the feed card, metadata, and publishing state from one workspace.
            </p>
          </div>
        </div>
      )}

      <section className="grid gap-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 lg:grid-cols-2">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">{t("postType")}</span>
          <select
            className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
            value={value.postType}
            onChange={(event) =>
              onChange({
                ...value,
                postType: event.target.value as PostFormValues["postType"],
                isPinned: event.target.value === "announcement" ? value.isPinned : false,
              })
            }
          >
            <option value="normal">{t("normal")}</option>
            <option value="announcement">{t("announcement")}</option>
            <option value="system">{t("system")}</option>
            <option value="photo">{t("photo")}</option>
          </select>
        </label>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">{t("status")}</span>
          <select
            className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
            value={value.status}
            onChange={(event) => onChange({ ...value, status: event.target.value as PostFormValues["status"] })}
          >
            <option value="published">{t("published")}</option>
            <option value="draft">{t("draft")}</option>
            <option value="archived">{t("archived")}</option>
          </select>
        </label>
      </section>

      <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">{t("title")}</span>
          <Input value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} placeholder={t("optionalTitle")} />
        </label>

        {value.postType === "announcement" ? (
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground">{t("content")}</span>
            <Textarea
              rows={9}
              value={value.content}
              onChange={(event) => onChange({ ...value, content: event.target.value, contentRichText: null })}
              placeholder={t("writePostBody")}
            />
          </label>
        ) : (
          <div className="grid gap-2 text-sm">
            <span className="font-medium text-foreground">{t("content")}</span>
            <AdminRichTextEditor
              value={value.contentRichText}
              fallback={value.content}
              placeholder="Write the post body..."
              onChange={(nextValue) =>
                onChange({
                  ...value,
                  content: nextValue.plainText,
                  contentRichText: nextValue.document,
                })
              }
            />
          </div>
        )}
      </section>

      {value.postType === "announcement" && (
        <section className="grid gap-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground">Author email</span>
            <Input
              value={value.authorEmail}
              onChange={(event) => onChange({ ...value, authorEmail: event.target.value })}
              placeholder="ha.nguyen@amanotes.com"
            />
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/85 px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={value.preserveOriginalAuthor}
              onChange={(event) => onChange({ ...value, preserveOriginalAuthor: event.target.checked })}
            />
            <span className="font-medium text-foreground">Preserve original author</span>
          </label>
        </section>
      )}

      <section className="grid gap-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 md:grid-cols-2 xl:grid-cols-3">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Visibility</span>
          <select
            className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
            value={value.visibility}
            onChange={(event) => onChange({ ...value, visibility: event.target.value as PostFormValues["visibility"] })}
          >
            <option value="authenticated">Authenticated</option>
            <option value="admin">Admin only</option>
          </select>
        </label>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground">Published at</span>
          <Input
            type="datetime-local"
            value={value.publishedAt}
            onChange={(event) => onChange({ ...value, publishedAt: event.target.value })}
          />
        </label>

        {value.postType === "announcement" ? (
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground">Announcement severity</span>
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
        ) : (
          <div className="rounded-[1.2rem] border border-border/70 bg-background/88 px-3 py-3">
            <p className="typography-label text-muted-foreground/80">Output</p>
            <p className="mt-2 text-sm text-foreground/85">Rich-text JSON is canonical; a plain-text fallback is kept for compatibility.</p>
          </div>
        )}
      </section>

      {value.postType === "announcement" && (
        <section className="grid gap-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground">Content format</span>
            <select
              className="h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground"
              value={value.contentFormat}
              onChange={(event) => onChange({ ...value, contentFormat: event.target.value as PostFormValues["contentFormat"] })}
            >
              <option value="plain_text">Plain text</option>
              <option value="mrkdwn">Slack mrkdwn</option>
            </select>
          </label>

          <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-end">
            <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/85 px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={value.postType === "announcement" ? value.isPinned : false}
                disabled={value.postType !== "announcement"}
                onChange={(event) => onChange({ ...value, isPinned: event.target.checked })}
              />
              <span className="font-medium text-foreground">Pin announcement</span>
            </label>

            <label className="grid gap-2 text-sm">
              <span className="font-medium text-foreground">Pin priority</span>
              <Input
                type="number"
                min={0}
                value={value.pinPriority}
                disabled={value.postType !== "announcement" || !value.isPinned}
                onChange={(event) => onChange({ ...value, pinPriority: Number(event.target.value || 0) })}
              />
            </label>
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/85 px-3 py-2 text-sm md:col-span-2">
            <input
              type="checkbox"
              checked={value.visibility !== "admin"}
              disabled
              readOnly
            />
            <span className="font-medium text-foreground">Published non-admin announcements show on public landing automatically (max 3)</span>
          </label>
        </section>
      )}

      {errorMessage && <p className="text-sm text-rose-700">{errorMessage}</p>}

      {!hideActions && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.4rem] border border-border/70 bg-card/65 p-4">
          <Button variant="outline" size="sm" onClick={onDelete} disabled={!canDelete || isDeleting}>
            {isDeleting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
            {t("common:actions.delete")}
          </Button>
          <Button size="sm" onClick={onSubmit} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            {value.id ? t("common:actions.save") + " Changes" : t("common:actions.create") + " Post"}
          </Button>
        </div>
      )}
    </div>
  );
}
