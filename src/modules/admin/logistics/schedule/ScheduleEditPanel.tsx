import { useState, useEffect } from "react";
import { Save, Trash2 } from "lucide-react";
import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import { AdminRichTextEditor } from "@/modules/admin/shared/AdminRichTextEditor";
import { isRichTextDocument, type RichTextDocument } from "@/lib/rich-text";
import { ScheduleImageGrid } from "./ScheduleImageGrid";
import type { ScheduleItemWithImages } from "./hooks/useScheduleAdmin";
import type { Database } from "@/types/database";

type ScheduleUpdate = Database["public"]["Tables"]["schedule_items"]["Update"];

interface ScheduleEditPanelProps {
  item: ScheduleItemWithImages;
  onUpdate: (values: ScheduleUpdate) => Promise<void>;
  onDelete: () => void;
  onUploadImage: (file: File) => Promise<void>;
  onDeleteImage: (imageId: string, imageUrl: string) => Promise<void>;
}

export function ScheduleEditPanel({ item, onUpdate, onDelete, onUploadImage, onDeleteImage }: ScheduleEditPanelProps) {
  const [form, setForm] = useState({
    title: item.title,
    time_block: item.time_block,
    time_range: item.time_range || "",
    location: item.location || "",
    description: item.description || "",
    descriptionRichText: isRichTextDocument(item.description_rich_text) ? (item.description_rich_text as RichTextDocument) : null,
    sort_order: item.sort_order,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setForm({
      title: item.title,
      time_block: item.time_block,
      time_range: item.time_range || "",
      location: item.location || "",
      description: item.description || "",
      descriptionRichText: isRichTextDocument(item.description_rich_text) ? (item.description_rich_text as RichTextDocument) : null,
      sort_order: item.sort_order,
    });
  }, [item.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate({
        title: form.title,
        time_block: form.time_block as "morning" | "afternoon" | "evening",
        time_range: form.time_range || null,
        location: form.location || null,
        description: form.description || null,
        description_rich_text: form.descriptionRichText,
        sort_order: form.sort_order,
      });
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "h-8 w-full rounded-lg border border-border/70 bg-card/70 px-3 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border";
  const labelCls = "typography-label font-semibold uppercase tracking-wider text-muted-foreground";

  return (
    <div className="rounded-lg border border-border/70 bg-card/60 p-4">
      <div className="space-y-3">
        <div>
          <label className={labelCls}>Title</label>
          <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Phase</label>
            <select
              value={form.time_block}
              onChange={e =>
                setForm(p => ({
                  ...p,
                  time_block: e.target.value as "morning" | "afternoon" | "evening",
                }))
              }
              className={inputCls + " [&>option]:bg-background"}
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Time Range</label>
            <input type="text" value={form.time_range} onChange={e => setForm(p => ({ ...p, time_range: e.target.value }))} className={inputCls} placeholder="09:00 - 12:00" />
          </div>
        </div>
        <div>
          <label className={labelCls}>Sort Order</label>
          <input
            type="number"
            value={form.sort_order}
            onChange={e => setForm(p => ({ ...p, sort_order: Number(e.target.value) || 0 }))}
            className={inputCls}
            min={0}
          />
        </div>
        <div>
          <label className={labelCls}>Location</label>
          <input type="text" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className={inputCls} placeholder="Hotel Lobby" />
        </div>
        <div className="grid gap-2">
          <label className={labelCls}>Description</label>
          <AdminRichTextEditor
            value={form.descriptionRichText}
            fallback={form.description}
            minHeightClassName="min-h-[180px]"
            compactToolbar
            placeholder="Activity description..."
            onChange={(nextValue) =>
              setForm((current) => ({
                ...current,
                description: nextValue.plainText,
                descriptionRichText: nextValue.document,
              }))
            }
          />
        </div>
      </div>

      <div className="mt-4">
        <ScheduleImageGrid images={item.images} onUpload={onUploadImage} onDelete={onDeleteImage} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-red-400 hover:bg-red-500/10">
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
        <button type="button" onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <AdminConfirmDialog
        open={confirmDelete}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => { onDelete(); setConfirmDelete(false); }}
        title="Delete Schedule Item"
        description="This will permanently remove this item and its images."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
