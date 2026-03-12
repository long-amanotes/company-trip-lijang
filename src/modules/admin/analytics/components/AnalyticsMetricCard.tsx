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
    <div className="rounded-[1.5rem] border border-border bg-card/70 p-5 shadow-[0_16px_36px_rgba(0,0,0,0.28)]">
      <p className="typography-metadata font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-semibold text-foreground">{value}</p>
        {deltaPct !== undefined && deltaPct !== null && (
          <span
            className={cn(
              "rounded-full px-2 py-1 typography-metadata font-semibold",
              tone === "success" && "bg-emerald-500/10 text-emerald-300",
              tone === "warning" && "bg-amber-500/10 text-amber-300",
              tone === "critical" && "bg-rose-500/10 text-rose-300",
              tone === "default" && "bg-accent/70 text-foreground/85",
            )}
          >
            {deltaPct > 0 ? "+" : ""}
            {Math.round(deltaPct)}%
          </span>
        )}
      </div>
      {caption && <p className="mt-2 text-sm text-muted-foreground">{caption}</p>}
    </div>
  );
}

