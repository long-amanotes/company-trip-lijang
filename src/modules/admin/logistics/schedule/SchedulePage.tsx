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
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-slate-200"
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
          <div className="h-full bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_36%),linear-gradient(180deg,#020617,#0f172a)] p-5">
            <div className="rounded-[1.5rem] border border-white/[0.08] bg-[rgba(8,8,8,0.72)] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">Day {selectedDay}</p>
              <h3 className="mt-3 text-3xl font-semibold text-white">Schedule Source Preview</h3>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                These source items remain domain-owned by Schedule. Journey Composer can later choose which ones appear on the map-first client experience.
              </p>

              <div className="mt-6 grid gap-3">
                {dayItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className="rounded-[1.35rem] border border-white/[0.08] bg-white/[0.03] p-4 text-left transition-colors hover:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">{item.time_block}</p>
                        <p className="mt-2 text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.time_range || "Time pending"} • {item.location || "Location pending"}</p>
                      </div>
                      <span className="rounded-full border border-white/[0.08] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300">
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
