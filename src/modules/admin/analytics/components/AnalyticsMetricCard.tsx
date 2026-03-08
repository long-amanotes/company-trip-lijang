import { cn } from "@/lib/utils";

type AnalyticsMetricCardProps = {
  caption?: string;
  deltaPct?: number | null;
  title: string;
  tone?: "default" | "success" | "warning" | "critical";
  value: number | string;
};

export function AnalyticsMetricCard({
  caption,
  deltaPct,
  title,
  tone = "default",
  value,
}: AnalyticsMetricCardProps) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5 shadow-[0_16px_36px_rgba(0,0,0,0.28)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">{title}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-semibold text-white">{value}</p>
        {deltaPct !== undefined && deltaPct !== null && (
          <span
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-semibold",
              tone === "success" && "bg-emerald-500/10 text-emerald-300",
              tone === "warning" && "bg-amber-500/10 text-amber-300",
              tone === "critical" && "bg-rose-500/10 text-rose-300",
              tone === "default" && "bg-white/[0.06] text-slate-300",
            )}
          >
            {deltaPct > 0 ? "+" : ""}
            {Math.round(deltaPct)}%
          </span>
        )}
      </div>
      {caption && <p className="mt-2 text-sm text-slate-400">{caption}</p>}
    </div>
  );
}

