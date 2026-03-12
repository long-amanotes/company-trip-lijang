import { CloudRain, Wind } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TripWeatherStop } from "@/modules/home/lib/trip-config";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

interface WeatherWidgetProps {
  weather: WeatherSnapshot | null | undefined;
  compact?: boolean;
  onSelectStop: (stopId: string) => void;
  selectedStopId: string;
  stops: TripWeatherStop[];
}

export function WeatherWidget({
  weather,
  compact = false,
  onSelectStop,
  selectedStopId,
  stops
}: WeatherWidgetProps) {
  const { t } = useTranslation("dashboard");
  const selectedStop = stops.find((stop) => stop.id === selectedStopId) ?? stops[0];

  return (
    <Card className="overflow-hidden border border-border bg-card/70 shadow-sm">
      <div className={cn("relative overflow-hidden", compact ? "h-24" : "h-28")}>
        <img
          src={selectedStop?.coverImageUrl}
          alt={selectedStop?.locationLabel || t("weatherStops.oldTown")}
          className="h-full w-full object-cover brightness-[0.4]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="typography-label font-bold uppercase tracking-[0.22em] text-foreground/85">{t("currentStop")}</p>
          <span className="mt-1 block font-display text-lg font-medium tracking-wide text-foreground">
            {weather?.locationLabel || selectedStop?.locationLabel || t("lijiang")}
          </span>
        </div>
      </div>
      <CardContent className={cn("space-y-4", compact ? "p-4 pt-4" : "p-6 pt-5")}>
        <h3 className="sr-only">Weather snapshot</h3>
        <div className="flex flex-wrap gap-2">
          {stops.map((stop) => {
            const active = stop.id === selectedStopId;

            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => onSelectStop(stop.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 typography-metadata font-semibold tracking-[0.02em] transition-colors",
                  active
                    ? "border-border bg-primary text-primary-foreground"
                    : "border-border bg-card/70 text-foreground/85 hover:bg-accent/70 hover:text-foreground"
                )}
              >
                {stop.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={cn("font-semibold tracking-tighter text-foreground", compact ? "text-3xl" : "text-4xl")}>
              {formatTemperature(weather?.temperatureC ?? null)}
            </p>
            <p className="typography-label font-bold uppercase tracking-[0.18em] text-muted-foreground">{weather?.weatherLabel || "Weather update"}</p>
          </div>
          <CloudRain className={cn("text-primary", compact ? "h-9 w-9" : "h-12 w-12")} />
        </div>

        <div className="grid gap-3 rounded-xl border border-border/40 bg-card/60 p-4 text-xs text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>High / Low</span>
            <span className="font-bold text-foreground">
              {formatTemperature(weather?.tempMaxC ?? null)} / {formatTemperature(weather?.tempMinC ?? null)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Rain probability</span>
            <span className="font-bold text-foreground">{weather?.precipitationProbabilityMax ?? 0}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5" />
              Wind
            </span>
            <span className="font-bold text-foreground">{weather?.windSpeedKmh ? `${Math.round(weather.windSpeedKmh)} km/h` : "--"}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-3 py-3 text-sm text-muted-foreground">
          {weather?.suggestion || "Check conditions before heading out"}
        </div>

        <p className="typography-metadata text-muted-foreground">
          Switch between the main stops to preview conditions before moving around during the trip.
        </p>
      </CardContent>
    </Card>
  );
}
