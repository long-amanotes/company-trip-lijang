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
              ? "bg-accent/85 text-foreground"
              : "text-muted-foreground hover:bg-card/80 hover:text-foreground/85"
          )}
        >
          Day {day}
          {(dayCounts[day] || 0) > 0 && (
            <span className="rounded-full bg-accent/80 px-1.5 py-0.5 text-[0.625rem] font-bold">{dayCounts[day]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
