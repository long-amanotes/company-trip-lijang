import { CloudRain, Wind } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

interface WeatherWidgetProps {
  weather: WeatherSnapshot | null | undefined;
  compact?: boolean;
}

export function WeatherWidget({ weather, compact = false }: WeatherWidgetProps) {
  return (
    <Card className="overflow-hidden border border-white/10 bg-white/[0.03] shadow-sm">
      <div className="relative h-20 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
          alt="Lijiang"
          className="h-full w-full object-cover brightness-[0.4]"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-lg font-medium tracking-wide text-white">
            {weather?.locationLabel || "Lijiang, Yunnan"}
          </span>
        </div>
      </div>
      <CardContent className={cn("space-y-4", compact ? "p-4 pt-4" : "p-6 pt-5")}>
        <h3 className="sr-only">Weather snapshot</h3>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={cn("font-semibold tracking-tighter text-white", compact ? "text-3xl" : "text-4xl")}>{formatTemperature(weather?.temperatureC ?? null)}</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{weather?.weatherLabel || "Weather update"}</p>
          </div>
          <CloudRain className={cn("text-primary", compact ? "h-9 w-9" : "h-12 w-12")} />
        </div>

        <div className="grid gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 text-xs text-slate-400">
          <div className="flex items-center justify-between">
            <span>High / Low</span>
            <span className="font-bold text-white">
              {formatTemperature(weather?.tempMaxC ?? null)} / {formatTemperature(weather?.tempMinC ?? null)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Rain probability</span>
            <span className="font-bold text-white">{weather?.precipitationProbabilityMax ?? 0}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5" />
              Wind
            </span>
            <span className="font-bold text-white">{weather?.windSpeedKmh ? `${Math.round(weather.windSpeedKmh)} km/h` : "--"}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-3 py-3 text-sm text-slate-400">
          {weather?.suggestion || "Check conditions before heading out"}
        </div>
      </CardContent>
    </Card>
  );
}
