import { cn } from "@/lib/utils";

interface ScheduleDayNavProps {
  selectedDay: number;
  onSelectDay: (day: number) => void;
  dayCounts: Record<number, number>;
}

export function ScheduleDayNav({ selectedDay, onSelectDay, dayCounts }: ScheduleDayNavProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(day => (
        <button
          key={day}
          type="button"
          onClick={() => onSelectDay(day)}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors",
            selectedDay === day
              ? "bg-white/[0.1] text-white"
              : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
          )}
        >
          Day {day}
          {(dayCounts[day] || 0) > 0 && (
            <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[9px] font-bold">{dayCounts[day]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
