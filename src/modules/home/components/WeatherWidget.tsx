import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  SunMedium,
  Umbrella,
  Wind,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TripWeatherStop } from "@/modules/home/lib/trip-config";
import type { WeatherHourlyForecast, WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

interface WeatherWidgetProps {
  weather: WeatherSnapshot | null | undefined;
  compact?: boolean;
  onSelectStop: (stopId: string) => void;
  selectedStopId: string;
  stops: TripWeatherStop[];
}

const TRIP_TIMEZONE = "Asia/Shanghai";
const ACTIVITY_WINDOWS = [
  { id: "morning", hour: 8 },
  { id: "lateMorning", hour: 11 },
  { id: "afternoon", hour: 15 },
  { id: "evening", hour: 19 },
] as const;

type ActivityWindowId = (typeof ACTIVITY_WINDOWS)[number]["id"];

type ActivityForecastOption = {
  id: ActivityWindowId;
  forecast: WeatherHourlyForecast;
  label: string;
  relativeLabel: string;
  whenLabel: string;
};

function getWeatherVisual(code: number, isDay: boolean) {
  if (code >= 95) return { icon: CloudLightning, iconClass: "text-amber-500" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: CloudSnow, iconClass: "text-sky-400" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { icon: CloudRain, iconClass: "text-primary" };
  if (code === 45 || code === 48) return { icon: CloudFog, iconClass: "text-slate-400 dark:text-slate-300" };
  if (code === 1 || code === 2) return { icon: isDay ? CloudSun : CloudMoon, iconClass: "text-primary" };
  if (code === 3) return { icon: Cloud, iconClass: "text-muted-foreground" };
  return { icon: isDay ? SunMedium : CloudMoon, iconClass: "text-primary" };
}

function formatTripTime(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TRIP_TIMEZONE,
  }).format(new Date(value));
}

function getTripHour(value: string) {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hour12: false,
      timeZone: TRIP_TIMEZONE,
    }).format(new Date(value))
  );
}

function formatTripDayToken(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    month: "numeric",
    day: "numeric",
    timeZone: TRIP_TIMEZONE,
  }).format(new Date(value));
}

function getRelativeLabel(value: string, t: (key: string, options?: Record<string, unknown>) => string) {
  const diffMinutes = Math.max(0, Math.round((new Date(value).getTime() - Date.now()) / 60000));
  if (diffMinutes <= 20) return t("weatherCard.now");
  if (diffMinutes < 60) return t("weatherCard.inMinutes", { count: diffMinutes });
  return t("weatherCard.inHours", { count: Math.round(diffMinutes / 60) });
}

function buildActivityForecasts(
  hourlyForecast: WeatherHourlyForecast[],
  locale: string,
  t: (key: string, options?: Record<string, unknown>) => string
) {
  const now = new Date();
  const todayToken = formatTripDayToken(now.toISOString(), locale);
  const tomorrowToken = formatTripDayToken(new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(), locale);

  return ACTIVITY_WINDOWS.map((slot) => {
    const forecast = hourlyForecast.find((entry) => getTripHour(entry.time) === slot.hour);
    if (!forecast) return null;

    const targetToken = formatTripDayToken(forecast.time, locale);
    const dayLabel =
      targetToken === todayToken
        ? t("weatherCard.today")
        : targetToken === tomorrowToken
          ? t("weatherCard.tomorrow")
          : t("weatherCard.later");

    return {
      id: slot.id,
      forecast,
      label: t(`weatherCard.windows.${slot.id}`),
      relativeLabel: getRelativeLabel(forecast.time, t),
      whenLabel: `${dayLabel} · ${formatTripTime(forecast.time, locale)}`
    } satisfies ActivityForecastOption;
  }).filter((entry): entry is ActivityForecastOption => Boolean(entry));
}

export function WeatherWidget({
  weather,
  compact = false,
  onSelectStop,
  selectedStopId,
  stops
}: WeatherWidgetProps) {
  const { t, i18n } = useTranslation("dashboard");
  const selectedStop = stops.find((stop) => stop.id === selectedStopId) ?? stops[0];
  const activityForecasts = useMemo(
    () => buildActivityForecasts(weather?.hourlyForecast ?? [], i18n.language, t),
    [i18n.language, t, weather?.hourlyForecast]
  );
  const [selectedWindowId, setSelectedWindowId] = useState<ActivityWindowId | null>(activityForecasts[0]?.id ?? null);

  useEffect(() => {
    if (!activityForecasts.length) {
      setSelectedWindowId(null);
      return;
    }

    if (!activityForecasts.some((option) => option.id === selectedWindowId)) {
      setSelectedWindowId(activityForecasts[0].id);
    }
  }, [activityForecasts, selectedWindowId]);

  const selectedForecastOption =
    activityForecasts.find((option) => option.id === selectedWindowId) ?? activityForecasts[0] ?? null;
  const selectedForecast = selectedForecastOption?.forecast ?? null;
  const visual = getWeatherVisual(selectedForecast?.weatherCode ?? weather?.weatherCode ?? 0, selectedForecast?.isDay ?? true);
  const WeatherIcon = visual.icon;
  const updatedAtLabel = weather?.updatedAt ? formatTripTime(weather.updatedAt, i18n.language) : "--";

  return (
    <Card className="overflow-hidden border border-border bg-card/70 shadow-sm">
      <div className={cn("relative overflow-hidden", compact ? "h-24" : "h-28")}>
        <img
          src={selectedStop?.coverImageUrl}
          alt={selectedStop?.locationLabel || t("weatherStops.oldTown")}
          className="h-full w-full object-cover brightness-[0.4]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="typography-label font-bold uppercase tracking-[0.22em] text-white/72">{t("currentStop")}</p>
          <span className="mt-1 block font-display text-lg font-medium tracking-wide text-white">
            {weather?.locationLabel || selectedStop?.locationLabel || t("lijiang")}
          </span>
        </div>
      </div>

      <CardContent className={cn("space-y-4", compact ? "p-4 pt-4" : "p-6 pt-5")}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="typography-card-title text-foreground">{t("weatherCard.title")}</h3>
            <p className="mt-1 typography-metadata text-muted-foreground">{t("weatherCard.updated", { time: updatedAtLabel })}</p>
          </div>
          <div className="rounded-full bg-primary/12 p-2.5 text-primary">
            <WeatherIcon className={cn("h-5 w-5", visual.iconClass)} />
          </div>
        </div>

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

        {activityForecasts.length > 0 ? (
          <div className="space-y-3">
            <div>
              <p className="typography-label text-muted-foreground">{t("weatherCard.timelineLabel")}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {activityForecasts.map((option) => {
                  const active = option.id === selectedForecastOption?.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedWindowId(option.id)}
                      className={cn(
                        "rounded-2xl border px-3 py-3 text-left transition-colors",
                        active
                          ? "border-primary/35 bg-primary/10 text-foreground"
                          : "border-border/70 bg-card/55 text-foreground/88 hover:bg-accent/70"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold">{option.label}</span>
                        <span className="typography-metadata text-muted-foreground">{option.relativeLabel}</span>
                      </div>
                      <p className="mt-1 typography-metadata text-muted-foreground">{option.whenLabel}</p>
                      <p className="mt-2 text-sm font-semibold text-foreground">
                        {formatTemperature(option.forecast.temperatureC)} · {option.forecast.weatherLabel}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-end justify-between gap-3 rounded-[1.75rem] border border-border/60 bg-card/60 p-4">
              <div className="min-w-0">
                <p className="typography-metadata text-muted-foreground">
                  {t("weatherCard.forecastFor", { when: selectedForecastOption?.whenLabel ?? t("fetchingWeather") })}
                </p>
                <p className={cn("mt-2 font-semibold tracking-tighter text-foreground", compact ? "text-3xl" : "text-4xl")}>
                  {formatTemperature(selectedForecast?.temperatureC ?? weather?.temperatureC ?? null)}
                </p>
                <p className="mt-1 text-sm font-medium text-foreground/88">
                  {selectedForecast?.weatherLabel || weather?.weatherLabel || "Weather update"}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <WeatherIcon className={cn(compact ? "h-10 w-10" : "h-12 w-12", visual.iconClass)} />
                <p className="typography-label text-muted-foreground">{selectedForecastOption?.relativeLabel ?? t("weatherCard.now")}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-4 text-sm text-muted-foreground">
            {t("weatherCard.emptyTimeline")}
          </div>
        )}

        <div className="grid gap-3 rounded-xl border border-border/40 bg-card/60 p-4 text-xs text-muted-foreground sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3">
            <span>{t("weatherCard.highLow")}</span>
            <span className="font-bold text-foreground">
              {formatTemperature(weather?.tempMaxC ?? null)} / {formatTemperature(weather?.tempMinC ?? null)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>{t("weatherCard.rainProbability")}</span>
            <span className="font-bold text-foreground">
              {selectedForecast?.precipitationProbability ?? weather?.precipitationProbabilityMax ?? 0}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5" />
              {t("weatherCard.wind")}
            </span>
            <span className="font-bold text-foreground">
              {selectedForecast?.windSpeedKmh ? `${Math.round(selectedForecast.windSpeedKmh)} km/h` : "--"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1">
              <Umbrella className="h-3.5 w-3.5" />
              {t("weatherCard.bestWindow")}
            </span>
            <span className="font-bold text-foreground">{selectedForecastOption?.label ?? "—"}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-3 py-3 text-sm text-muted-foreground">
          {selectedForecast?.suggestion || weather?.suggestion || "Check conditions before heading out"}
        </div>

        <p className="typography-metadata text-muted-foreground">
          {t("weatherCard.guidance")}
        </p>
      </CardContent>
    </Card>
  );
}
