import { CloudRain, Wind } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

interface WeatherWidgetProps {
  weather: WeatherSnapshot | null | undefined;
  compact?: boolean;
}

export function WeatherWidget({ weather, compact = false }: WeatherWidgetProps) {
  return (
    <Card className="glass-card border-0">
      <CardHeader className={cn("pb-3", compact && "p-4 pb-2")}>
        <CardTitle className={cn("flex items-center justify-between gap-3", compact ? "text-base" : "text-xl")}>
          <span>Weather</span>
          <span className="text-sm font-normal text-slate-500">{weather?.locationLabel || "Lijiang"}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className={cn("space-y-4", compact && "p-4 pt-0")}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={cn("font-semibold text-slate-900", compact ? "text-3xl" : "text-4xl")}>{formatTemperature(weather?.temperatureC ?? null)}</p>
            <p className="text-sm text-slate-600">{weather?.weatherLabel || "Weather update"}</p>
          </div>
          <div className="rounded-2xl bg-white/80 px-3 py-2 text-right text-xs text-slate-600">
            <p>High / Low</p>
            <p className="font-medium text-slate-900">
              {formatTemperature(weather?.tempMaxC ?? null)} / {formatTemperature(weather?.tempMinC ?? null)}
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/70 bg-white/75 px-3 py-3 text-sm text-slate-600">
            <p className="inline-flex items-center gap-1 font-medium text-slate-900">
              <CloudRain className="h-4 w-4" />
              Rain probability
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{weather?.precipitationProbabilityMax ?? 0}%</p>
          </div>
          <div className="rounded-2xl border border-white/70 bg-white/75 px-3 py-3 text-sm text-slate-600">
            <p className="inline-flex items-center gap-1 font-medium text-slate-900">
              <Wind className="h-4 w-4" />
              Wind
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{weather?.windSpeedKmh ? `${Math.round(weather.windSpeedKmh)} km/h` : "--"}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-3 py-3 text-sm text-slate-600">
          {weather?.suggestion || "Check conditions before heading out"}
        </div>
      </CardContent>
    </Card>
  );
}
