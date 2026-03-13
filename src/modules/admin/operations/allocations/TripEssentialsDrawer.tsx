import { useEffect, useRef, useState } from "react";

import { AdminContentEditorToolbar } from "@/modules/admin/shared/AdminContentEditorToolbar";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import type { AllocationRow } from "@/modules/admin/operations/allocations/hooks/useAllocations";

interface TripEssentialsDrawerProps {
  open: boolean;
  row: AllocationRow | null;
  initialValue: string;
  onClose: () => void;
  onApply: (value: string | null) => void;
}

export function TripEssentialsDrawer({
  open,
  row,
  initialValue,
  onClose,
  onApply,
}: TripEssentialsDrawerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    if (!open) {
      return;
    }

    setValue(initialValue);
  }, [initialValue, open]);

  if (!row) {
    return null;
  }

  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      title="Trip Essentials"
      description="Edit the public markdown block in a focused popup instead of a narrow side panel."
      size="default"
    >
      <div className="space-y-4">
        <div className="rounded-[1.1rem] border border-border/70 bg-card/70 p-4">
          <p className="text-sm font-semibold text-foreground">{row.display_name || row.email}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Public section on the traveler profile. Everyone can read this block, so keep it focused on packing notes,
            personal prep tips, or special reminders the team should know before departure.
          </p>
        </div>

        <div>
          <label className="typography-label font-semibold uppercase tracking-wider text-muted-foreground">Markdown content</label>
          <div className="mt-2">
            <AdminContentEditorToolbar
              mode="markdown"
              textareaRef={textareaRef}
              value={value}
              onChange={setValue}
            />
          </div>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            rows={14}
            className="mt-2 min-h-[240px] w-full resize-y rounded-lg border border-border/70 bg-card/70 px-3 py-2 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border"
            placeholder={"- Bring a compact rain jacket\n- Avoid dairy on the first day at altitude\n- Keep motion-sickness tablets in your day bag"}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setValue("")}
            className="rounded-lg border border-border/70 px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-accent/60 hover:text-foreground"
          >
            Clear
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border/70 px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onApply(value.trim() ? value.trim() : null)}
              className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </AdminDrawer>
  );
}
