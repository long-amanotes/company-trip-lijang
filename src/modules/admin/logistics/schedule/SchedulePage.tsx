import { Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { ScheduleCreateDrawer } from "@/modules/admin/logistics/schedule/ScheduleCreateDrawer";
import { ScheduleDayNav } from "@/modules/admin/logistics/schedule/ScheduleDayNav";
import { ScheduleEditPanel } from "@/modules/admin/logistics/schedule/ScheduleEditPanel";
import { ScheduleItemCard } from "@/modules/admin/logistics/schedule/ScheduleItemCard";
import { useScheduleAdmin } from "@/modules/admin/logistics/schedule/hooks/useScheduleAdmin";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminSplitView } from "@/modules/admin/shared/AdminSplitView";

export function SchedulePage() {
  const {
    items,
    dayItems,
    isLoading,
    selectedDay,
    setSelectedDay,
    dayCounts,
    createItem,
    updateItem,
    deleteItem,
    uploadImage,
    deleteImage,
  } = useScheduleAdmin();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const selectedItem = useMemo(
    () => dayItems.find((item) => item.id === selectedItemId) || dayItems[0] || null,
    [dayItems, selectedItemId],
  );

  if (isLoading) {
    return <AdminLoadingState variant="cards" />;
  }

  return (
    <div>
      <AdminPageHeader
        title="Schedule"
        description="Manage source itinerary items and media before they are composed into the Journey."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Schedule Item
          </button>
        }
      >
        <ScheduleDayNav selectedDay={selectedDay} onSelectDay={setSelectedDay} dayCounts={dayCounts} />
      </AdminPageHeader>

      <AdminSplitView
        leftPanel={
          <div className="space-y-3 p-3">
            {dayItems.length === 0 ? (
              <AdminEmptyState title="No items for this day" icon={Plus} description="Create the first source schedule item for this trip day." action={{ label: "Add Item", onClick: () => setCreateOpen(true) }} />
            ) : (
              dayItems.map((item) => (
                <ScheduleItemCard key={item.id} item={item} isSelected={selectedItem?.id === item.id} onClick={() => setSelectedItemId(item.id)} />
              ))
            )}
          </div>
        }
        centerPanel={
          <div className="h-full bg-gradient-to-b from-card/85 to-background p-5">
            <div className="rounded-[1.5rem] border border-border/70 bg-card/80 p-5">
              <p className="typography-label font-semibold uppercase tracking-[0.24em] text-muted-foreground">Day {selectedDay}</p>
              <h3 className="mt-3 text-3xl font-semibold text-foreground">Schedule Source Preview</h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                These source items remain domain-owned by Schedule. Journey Composer can later choose which ones appear on the map-first client experience.
              </p>

              <div className="mt-6 grid gap-3">
                {dayItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className="rounded-[1.35rem] border border-border/70 bg-card/70 p-4 text-left transition-colors hover:bg-accent/60"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">{item.time_block}</p>
                        <p className="mt-2 text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{item.time_range || "Time pending"} • {item.location || "Location pending"}</p>
                      </div>
                      <span className="rounded-full border border-border/70 px-3 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-foreground/85">
                        #{item.sort_order}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        }
        rightPanel={
          selectedItem ? (
            <div className="p-4">
              <ScheduleEditPanel
                item={selectedItem}
                onUpdate={(values) => updateItem(selectedItem.id, values)}
                onDelete={async () => {
                  await deleteItem(selectedItem.id);
                  setSelectedItemId(null);
                }}
                onUploadImage={(file) => uploadImage(selectedItem.id, file)}
                onDeleteImage={deleteImage}
              />
            </div>
          ) : (
            <div className="p-4">
              <AdminEmptyState title="Select an item" icon={Plus} description="Choose a schedule item to edit its copy, timing, and attached images." />
            </div>
          )
        }
        leftWidth="w-72"
        rightWidth="w-[420px]"
      />

      <ScheduleCreateDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultDay={selectedDay}
        defaultSortOrder={Math.max(...items.filter((item) => item.day_number === selectedDay).map((item) => item.sort_order), -1) + 1}
        onCreate={createItem}
      />
    </div>
  );
}
