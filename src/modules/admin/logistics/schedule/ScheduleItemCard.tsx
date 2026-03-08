import { Clock, MapPin, GripVertical } from "lucide-react";
import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import { cn } from "@/lib/utils";
import type { ScheduleItemWithImages } from "./hooks/useScheduleAdmin";

interface ScheduleItemCardProps {
  item: ScheduleItemWithImages;
  isSelected: boolean;
  onClick: () => void;
}

export function ScheduleItemCard({ item, isSelected, onClick }: ScheduleItemCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-lg border p-3 text-left transition-colors",
        isSelected
          ? "border-white/15 bg-white/[0.06]"
          : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
      )}
    >
      <div className="flex items-start gap-2">
        <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <AdminStatusBadge
              status={item.time_block}
              variant={item.time_block === "morning" ? "info" : item.time_block === "afternoon" ? "warning" : "neutral"}
            />
          </div>
          <p className="text-xs font-medium text-white truncate">{item.title}</p>
          <div className="mt-1 flex items-center gap-3 text-[10px] text-slate-500">
            {item.time_range && (
              <span className="flex items-center gap-1">
                <Clock className="h-2.5 w-2.5" />
                {item.time_range}
              </span>
            )}
            {item.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-2.5 w-2.5" />
                {item.location}
              </span>
            )}
          </div>
          {item.images.length > 0 && (
            <div className="mt-1.5 flex gap-1">
              {item.images.slice(0, 3).map(img => (
                <img key={img.id} src={img.image_url} alt="" className="h-6 w-6 rounded object-cover" />
              ))}
              {item.images.length > 3 && (
                <span className="flex h-6 w-6 items-center justify-center rounded bg-white/[0.06] text-[8px] text-slate-400">+{item.images.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
