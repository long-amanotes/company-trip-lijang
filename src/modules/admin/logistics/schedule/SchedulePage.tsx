import { CalendarDays, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { AdminModalWorkspace } from "@/modules/admin/shared/AdminModalWorkspace";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { ScheduleCreateDrawer } from "@/modules/admin/logistics/schedule/ScheduleCreateDrawer";
import { ScheduleDayNav } from "@/modules/admin/logistics/schedule/ScheduleDayNav";
import { ScheduleEditPanel } from "@/modules/admin/logistics/schedule/ScheduleEditPanel";
import { ScheduleItemCard } from "@/modules/admin/logistics/schedule/ScheduleItemCard";
import { useScheduleAdmin } from "@/modules/admin/logistics/schedule/hooks/useScheduleAdmin";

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
    deleteImage
  } = useScheduleAdmin();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId) ?? dayItems[0] ?? null,
    [dayItems, items, selectedItemId]
  );

  useEffect(() => {
    if (!dayItems.length) {
      setSelectedItemId(null);
      return;
    }

    if (!selectedItemId || !dayItems.some((item) => item.id === selectedItemId)) {
      setSelectedItemId(dayItems[0].id);
    }
  }, [dayItems, selectedItemId]);

  if (isLoading) {
    return <AdminLoadingState variant="cards" />;
  }

  const openEditorForItem = (itemId: string) => {
    setSelectedItemId(itemId);
    setEditorOpen(true);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Schedule"
        description="Keep the day-by-day source schedule readable on the page. Open a dedicated popup only when you need to edit copy, timing, or images."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule Item
          </Button>
        }
      />

      <section className="rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="typography-label text-muted-foreground/80">Day switcher</p>
            <h3 className="mt-1 text-lg font-semibold text-foreground">Choose a trip day, then open items in a popup workspace</h3>
          </div>
          <ScheduleDayNav selectedDay={selectedDay} onSelectDay={setSelectedDay} dayCounts={dayCounts} />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <section className="space-y-3 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="typography-label text-muted-foreground/80">Day {selectedDay}</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Source items</h3>
            </div>
            <span className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/80">
              {dayItems.length} items
            </span>
          </div>

          {dayItems.length === 0 ? (
            <AdminEmptyState
              title="No items for this day"
              icon={Plus}
              description="Create the first source schedule item for this trip day."
              action={{ label: "Add Item", onClick: () => setCreateOpen(true) }}
            />
          ) : (
            dayItems.map((item) => (
              <ScheduleItemCard
                key={item.id}
                item={item}
                isSelected={selectedItem?.id === item.id}
                onClick={() => openEditorForItem(item.id)}
              />
            ))
          )}
        </section>

        <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="typography-label text-muted-foreground/80">Day preview</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Review the schedule density before editing</h3>
            </div>
            {selectedItem && (
              <Button variant="outline" onClick={() => setEditorOpen(true)}>
                Edit Selected Item
              </Button>
            )}
          </div>

          {dayItems.length === 0 ? (
            <div className="rounded-[1.2rem] border border-dashed border-border/70 bg-background/72 p-6 text-sm leading-6 text-muted-foreground">
              Nothing is scheduled for Day {selectedDay} yet.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {dayItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openEditorForItem(item.id)}
                  className={`rounded-[1.3rem] border p-4 text-left transition-colors ${
                    item.id === selectedItem?.id
                      ? "border-primary/30 bg-primary/[0.08]"
                      : "border-border/70 bg-background/82 hover:bg-background/92"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="typography-label uppercase tracking-[0.18em] text-muted-foreground">{item.time_block}</p>
                      <p className="mt-2 text-base font-semibold text-foreground">{item.title}</p>
                      <p className="mt-2 text-sm text-muted-foreground/85">{item.time_range || "Time pending"}</p>
                      <p className="mt-1 text-sm text-muted-foreground/85">{item.location || "Location pending"}</p>
                    </div>
                    <div className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/80">
                      #{item.sort_order}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="rounded-[1.3rem] border border-border/70 bg-background/82 p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              <p className="text-sm font-medium text-foreground">Source schedule notes</p>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Schedule owns the operational itinerary. Journey Composer can later reuse these items without forcing the full editor to stay open on this page.
            </p>
          </div>
        </section>
      </div>

      <AdminModalWorkspace
        open={editorOpen && Boolean(selectedItem)}
        onClose={() => setEditorOpen(false)}
        title={selectedItem ? selectedItem.title : "Edit Schedule Item"}
        description="Edit the selected source entry in one focused popup. Media stays inside this flow instead of occupying permanent page space."
        footerActions={
          <Button variant="outline" onClick={() => setEditorOpen(false)}>
            Close
          </Button>
        }
      >
        {selectedItem ? (
          <ScheduleEditPanel
            item={selectedItem}
            onUpdate={(values) => updateItem(selectedItem.id, values)}
            onDelete={async () => {
              await deleteItem(selectedItem.id);
              setSelectedItemId(null);
              setEditorOpen(false);
            }}
            onUploadImage={(file) => uploadImage(selectedItem.id, file)}
            onDeleteImage={deleteImage}
          />
        ) : (
          <AdminEmptyState
            title="Select an item"
            icon={Plus}
            description="Choose a schedule item to edit its copy, timing, and attached images."
          />
        )}
      </AdminModalWorkspace>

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
