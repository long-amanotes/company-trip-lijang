import { useEffect, useState } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import type { Database } from "@/types/database";

type AnnouncementRow = Database["public"]["Tables"]["announcements"]["Row"];
type AnnouncementInsert = Database["public"]["Tables"]["announcements"]["Insert"];
type AnnouncementUpdate = Database["public"]["Tables"]["announcements"]["Update"];
type Severity = Database["public"]["Enums"]["announcement_severity"];

interface AnnouncementFormDrawerProps {
  open: boolean;
  onClose: () => void;
  announcement: AnnouncementRow | null;
  onCreate: (values: AnnouncementInsert) => Promise<void>;
  onUpdate: (id: string, values: AnnouncementUpdate) => Promise<void>;
}

function toInputDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 16);
}

function fromInputDate(value: string): string | null {
  if (!value?.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function AnnouncementFormDrawer({
  open,
  onClose,
  announcement,
  onCreate,
  onUpdate,
}: AnnouncementFormDrawerProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [severity, setSeverity] = useState<Severity>("info");
  const [isPinned, setIsPinned] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [publishedAt, setPublishedAt] = useState("");
  const [activeFrom, setActiveFrom] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (announcement) {
      setTitle(announcement.title);
      setContent(announcement.content);
      setSeverity(announcement.severity);
      setIsPinned(announcement.is_pinned);
      setIsPublic(announcement.is_public);
      setPublishedAt(toInputDate(announcement.published_at));
      setActiveFrom(toInputDate(announcement.active_from));
      setExpiresAt(toInputDate(announcement.expires_at));
    } else {
      const now = toInputDate(new Date().toISOString());
      setTitle("");
      setContent("");
      setSeverity("info");
      setIsPinned(false);
      setIsPublic(true);
      setPublishedAt(now);
      setActiveFrom(now);
      setExpiresAt("");
    }
  }, [announcement, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const titleTrimmed = title.trim();
    if (!titleTrimmed) return;

    const published = fromInputDate(publishedAt) ?? new Date().toISOString();
    const active = fromInputDate(activeFrom);
    const expires = fromInputDate(expiresAt);

    setSaving(true);
    try {
      const payload = {
        title: titleTrimmed,
        content: content.trim() || "",
        severity,
        is_pinned: isPinned,
        is_public: isPublic,
        published_at: published,
        active_from: active,
        expires_at: expires,
      };
      if (announcement) {
        await onUpdate(announcement.id, payload);
      } else {
        await onCreate(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "h-8 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-white/15";
  const labelCls = "text-[10px] font-semibold uppercase tracking-wider text-slate-500";

  return (
    <AdminDrawer open={open} onClose={onClose} title={announcement ? "Edit announcement" : "Create announcement"} width="w-[480px]">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
            placeholder="e.g. Schedule update"
          />
        </div>

        <div>
          <label className={labelCls}>Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="min-h-[80px] w-full resize-y rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-white/15"
            placeholder="Message body (plain text or markdown)"
          />
        </div>

        <div>
          <label className={labelCls}>Severity</label>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as Severity)}
            className={inputCls + " [&>option]:bg-slate-900"}
          >
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="announcement-pinned"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-white/5 text-white focus:ring-white/20"
            />
            <label htmlFor="announcement-pinned" className="text-xs text-slate-300">
              Pinned
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="announcement-public"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-white/5 text-white focus:ring-white/20"
            />
            <label htmlFor="announcement-public" className="text-xs text-slate-300">
              Public (visible to users)
            </label>
          </div>
        </div>

        <div>
          <label className={labelCls}>Published at</label>
          <input
            type="datetime-local"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Active from (optional)</label>
            <input
              type="datetime-local"
              value={activeFrom}
              onChange={(e) => setActiveFrom(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Expires at (optional)</label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-white py-2.5 text-xs font-semibold text-black hover:bg-slate-200 disabled:opacity-50"
        >
          {saving ? "Saving..." : announcement ? "Update announcement" : "Create announcement"}
        </button>
      </form>
    </AdminDrawer>
  );
}
