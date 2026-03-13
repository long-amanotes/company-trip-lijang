import { useEffect, useState } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminRichTextEditor } from "@/modules/admin/shared/AdminRichTextEditor";
import type { RichTextDocument } from "@/lib/rich-text";
import type { Database } from "@/types/database";

type ScheduleInsert = Database["public"]["Tables"]["schedule_items"]["Insert"];

interface ScheduleCreateDrawerProps {
  open: boolean;
  onClose: () => void;
  defaultDay: number;
  defaultSortOrder: number;
  onCreate: (values: ScheduleInsert) => Promise<void>;
}

export function ScheduleCreateDrawer({ open, onClose, defaultDay, defaultSortOrder, onCreate }: ScheduleCreateDrawerProps) {
  const [form, setForm] = useState({
    day_number: defaultDay,
    time_block: "morning" as Database["public"]["Enums"]["time_block"],
    title: "",
    time_range: "",
    location: "",
    description: "",
    descriptionRichText: null as RichTextDocument | null,
    sort_order: defaultSortOrder,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm({
      day_number: defaultDay,
      time_block: "morning",
      title: "",
      time_range: "",
      location: "",
      description: "",
      descriptionRichText: null,
      sort_order: defaultSortOrder,
    });
  }, [defaultDay, defaultSortOrder, open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onCreate({
        day_number: form.day_number,
        time_block: form.time_block,
        title: form.title.trim(),
        time_range: form.time_range || null,
        location: form.location || null,
        description: form.description || null,
        description_rich_text: form.descriptionRichText,
        sort_order: form.sort_order,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "h-8 w-full rounded-lg border border-border/70 bg-card/70 px-3 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border";
  const labelCls = "typography-label font-semibold uppercase tracking-wider text-muted-foreground";

  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      title="Add Schedule Item"
      description="Create the source schedule entry in a large popup, then refine the detailed copy in the editor workspace."
      size="default"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Trip Day</label>
            <input
              type="number"
              min={1}
              max={10}
              value={form.day_number}
              onChange={(event) => setForm((current) => ({ ...current, day_number: Number(event.target.value) || 1 }))}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phase</label>
            <select
              value={form.time_block}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  time_block: event.target.value as Database["public"]["Enums"]["time_block"],
                }))
              }
              className={inputCls + " [&>option]:bg-background"}
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            className={inputCls}
            placeholder="Arrival and hotel transfer"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Time Range</label>
            <input
              type="text"
              value={form.time_range}
              onChange={(event) => setForm((current) => ({ ...current, time_range: event.target.value }))}
              className={inputCls}
              placeholder="13:30 - 15:00"
            />
          </div>
          <div>
            <label className={labelCls}>Sort Order</label>
            <input
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
            className={inputCls}
            placeholder="Hotel lobby"
          />
        </div>

        <div className="grid gap-2">
          <label className={labelCls}>Description</label>
          <AdminRichTextEditor
            value={form.descriptionRichText}
            fallback={form.description}
            compactToolbar
            minHeightClassName="min-h-[180px]"
            placeholder="Optional notes for admin or Journey composition."
            onChange={(nextValue) =>
              setForm((current) => ({
                ...current,
                description: nextValue.plainText,
                descriptionRichText: nextValue.document,
              }))
            }
          />
        </div>

        <button type="submit" disabled={saving} className="w-full rounded-lg bg-primary py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          {saving ? "Creating..." : "Create Schedule Item"}
        </button>
      </form>
    </AdminDrawer>
  );
}
