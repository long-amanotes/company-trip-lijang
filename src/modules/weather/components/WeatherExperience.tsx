import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Clock3, MapPin, Sparkles, Umbrella, Wind } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TripWeatherStop } from "@/modules/home/lib/trip-config";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";
import {
  buildActivityForecasts,
  formatTripMonthDay,
  formatTripTime,
  formatTripWeekday,
  getTripDayLabel,
  getWeatherVisual,
  isSameTripDay,
} from "@/modules/weather/lib/weather-ui";

interface WeatherExperienceProps {
  error?: string | null;
  loading?: boolean;
  onRetry?: () => void;
  onSelectStop: (stopId: string) => void;
  selectedStopId: string;
  stops: TripWeatherStop[];
  weather: WeatherSnapshot | null | undefined;
}

const glassPanelClass =
  "min-w-0 overflow-hidden rounded-[1.55rem] border border-white/10 bg-slate-950/78 text-white shadow-[0_28px_80px_rgba(15,23,42,0.28)] backdrop-blur-2xl sm:rounded-[1.85rem]";

type WeatherMotionScene = "clear" | "rain" | "snow" | "storm" | "wind" | "cloud";

export function WeatherExperience({
  error = null,
  loading = false,
  onRetry,
  onSelectStop,
  selectedStopId,
  stops,
  weather,
}: WeatherExperienceProps) {
  const { t, i18n } = useTranslation("weather");
  const prefersReducedMotion = useReducedMotion();
  const selectedStop = stops.find((stop) => stop.id === selectedStopId) ?? stops[0];
  const activityForecasts = useMemo(
    () => buildActivityForecasts(weather?.hourlyForecast ?? [], i18n.language, t),
    [i18n.language, t, weather?.hourlyForecast]
  );
  const hourlyForecast = weather?.hourlyForecast ?? [];
  const [selectedForecastTime, setSelectedForecastTime] = useState<string | null>(
    activityForecasts[0]?.forecast.time ?? hourlyForecast[0]?.time ?? null
  );

  useEffect(() => {
    const availableTimes = new Set(hourlyForecast.map((entry) => entry.time));
    const fallbackTime = activityForecasts[0]?.forecast.time ?? hourlyForecast[0]?.time ?? null;

    if (!fallbackTime) {
      setSelectedForecastTime(null);
      return;
    }

    if (!selectedForecastTime || !availableTimes.has(selectedForecastTime)) {
      setSelectedForecastTime(fallbackTime);
    }
  }, [activityForecasts, hourlyForecast, selectedForecastTime]);

  if (loading && !weather) {
    return <WeatherExperienceState kind="loading" message={t("status.loadingBody")} title={t("status.loadingTitle")} />;
  }

  if (error && !weather) {
    return (
      <WeatherExperienceState
        action={
          onRetry ? (
            <Button onClick={onRetry} size="sm">
              {t("status.retry")}
            </Button>
          ) : null
        }
        kind="error"
        message={error}
        title={t("status.errorTitle")}
      />
    );
  }

  if (!weather) {
    return <WeatherExperienceState kind="loading" message={t("status.loadingBody")} title={t("status.loadingTitle")} />;
  }

  const selectedForecast =
    hourlyForecast.find((entry) => entry.time === selectedForecastTime) ?? activityForecasts[0]?.forecast ?? hourlyForecast[0] ?? null;
  const selectedActivity = activityForecasts.find((entry) => entry.forecast.time === selectedForecast?.time) ?? null;
  const selectedDaily = selectedForecast
    ? weather.dailyForecast.find((entry) => isSameTripDay(entry.date, selectedForecast.time, i18n.language)) ?? weather.dailyForecast[0] ?? null
    : weather.dailyForecast[0] ?? null;
  const visual = getWeatherVisual(selectedForecast?.weatherCode ?? weather.weatherCode, selectedForecast?.isDay ?? true);
  const WeatherIcon = visual.icon;
  const locationLabel = weather.locationLabel || selectedStop.locationLabel;
  const selectedWhenLabel = selectedForecast
    ? `${getTripDayLabel(selectedForecast.time, i18n.language, t)} · ${formatTripTime(selectedForecast.time, i18n.language)}`
    : t("relative.now");
  const scene = getWeatherMotionScene(
    selectedForecast?.weatherCode ?? weather.weatherCode,
    selectedForecast?.windSpeedKmh ?? weather.windSpeedKmh
  );

  return (
    <div className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(120,119,198,0.22),transparent_28%),radial-gradient(circle_at_78%_0%,rgba(56,189,248,0.22),transparent_24%),radial-gradient(circle_at_50%_100%,rgba(251,191,36,0.14),transparent_20%)]" />

      <section className="relative overflow-hidden rounded-[1.9rem] border border-white/10 bg-slate-950 text-white shadow-[0_38px_110px_rgba(15,23,42,0.34)] sm:rounded-[2.4rem]">
        <div className={cn("absolute inset-0 bg-gradient-to-br", visual.heroGradientClass)} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.28),transparent_25%),radial-gradient(circle_at_85%_10%,rgba(255,255,255,0.18),transparent_18%),linear-gradient(180deg,rgba(2,6,23,0.08),rgba(2,6,23,0.76))]" />
        <div className="absolute -right-16 top-[-5rem] h-56 w-56 rounded-full bg-white/16 blur-3xl" />
        <WeatherAtmosphere reducedMotion={prefersReducedMotion} scene={scene} />

        <div className="relative p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col items-start gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/70 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/14 bg-white/8 px-3 py-1.5">{t("page.heroTag")}</span>
              <span>{t("page.updated", { time: formatTripTime(weather.updatedAt, i18n.language) })}</span>
            </div>
            <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1.5">{t("page.sectionLabel")}</span>
          </div>

          <div className="mt-6 grid gap-5 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
            <div className="text-center lg:text-left">
              <p className="typography-label text-white/60">{locationLabel}</p>
              <h1 className="mt-4 font-display text-5xl font-semibold leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
                {formatTemperature(selectedForecast?.temperatureC ?? weather.temperatureC)}
              </h1>
              <p className="mt-3 text-lg font-semibold text-white/94 sm:mt-4 sm:text-2xl">
                {selectedForecast?.weatherLabel ?? weather.weatherLabel}
              </p>
              <p className="mt-3 text-sm leading-6 text-white/76 sm:text-base">{selectedWhenLabel}</p>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/74 lg:mx-0">
                {selectedForecast?.suggestion || weather.suggestion}
              </p>
            </div>

            <div className="rounded-[1.45rem] border border-white/12 bg-white/10 p-4 backdrop-blur-2xl sm:rounded-[1.8rem]">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="typography-label text-white/58">{t("page.heroLocationLabel")}</p>
                  <p className="mt-2 truncate text-lg font-semibold text-white">{locationLabel}</p>
                </div>
                <div className="h-16 w-16 overflow-hidden rounded-[1.35rem] border border-white/12 bg-white/10">
                  <img src={selectedStop.coverImageUrl} alt={locationLabel} className="h-full w-full object-cover" />
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <WeatherHighlightRow
                  icon={<WeatherIcon className={cn("h-5 w-5", visual.iconClass)} />}
                  label={t("page.forecastFor")}
                  value={selectedWhenLabel}
                />
                <WeatherHighlightRow
                  icon={<CalendarDays className="h-5 w-5 text-white/78" />}
                  label={t("labels.highLow")}
                  value={`${formatTemperature(selectedDaily?.temperatureMaxC ?? weather.tempMaxC)} / ${formatTemperature(selectedDaily?.temperatureMinC ?? weather.tempMinC)}`}
                />
                <WeatherHighlightRow
                  icon={<Umbrella className="h-5 w-5 text-white/78" />}
                  label={t("labels.rain")}
                  value={`${selectedForecast?.precipitationProbability ?? selectedDaily?.precipitationProbabilityMax ?? weather.precipitationProbabilityMax ?? 0}%`}
                />
              </div>
            </div>
          </div>

          {activityForecasts.length > 0 ? (
            <div className="mt-6 grid gap-3 min-[390px]:grid-cols-2 xl:grid-cols-4">
              {activityForecasts.map((option) => {
                const active = option.forecast.time === selectedForecast?.time;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedForecastTime(option.forecast.time)}
                    className={cn(
                      "rounded-[1.35rem] border px-4 py-4 text-left backdrop-blur-xl transition-all sm:rounded-[1.55rem]",
                      active
                        ? "border-white/22 bg-white/18 shadow-[0_20px_48px_rgba(15,23,42,0.22)]"
                        : "border-white/10 bg-white/8 hover:bg-white/12"
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-white">{option.label}</span>
                      <span className="typography-metadata text-white/62">{option.relativeLabel}</span>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-[0.16em] text-white/56">{option.whenLabel}</p>
                    <p className="mt-3 text-base font-semibold text-white/94">
                      {formatTemperature(option.forecast.temperatureC)} · {option.forecast.weatherLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-[1.35rem] border border-white/10 bg-white/8 px-4 py-4 text-sm text-white/72 backdrop-blur-xl sm:rounded-[1.55rem]">
              {t("page.emptyTimeline")}
            </div>
          )}
        </div>
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.24fr)_360px] xl:gap-6">
        <div className="order-2 min-w-0 space-y-5 xl:order-1 xl:space-y-6">
          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="hidden typography-label text-white/56 md:block">{t("page.timelineTitle")}</p>
                <h2 className="text-base font-semibold text-white sm:text-lg lg:text-xl">{t("page.timelineHeadline")}</h2>
                <p className="mt-2 hidden max-w-2xl text-xs leading-6 text-white/68 md:block md:text-sm">{t("page.timelineDescription")}</p>
              </div>
              <div className="hidden w-full whitespace-normal rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/58 md:block md:w-auto md:max-w-full md:truncate md:text-xs md:tracking-[0.16em]">
                {t("page.selectedHour", { when: selectedWhenLabel })}
              </div>
            </div>

            {hourlyForecast.length > 0 ? (
              <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-5 sm:px-0">
                {hourlyForecast.map((entry) => {
                  const active = entry.time === selectedForecast?.time;
                  const entryVisual = getWeatherVisual(entry.weatherCode, entry.isDay);
                  const EntryIcon = entryVisual.icon;

                  return (
                    <button
                      key={entry.time}
                      type="button"
                      onClick={() => setSelectedForecastTime(entry.time)}
                      className={cn(
                        "min-w-[110px] rounded-[1.3rem] border px-3.5 py-4 text-left transition-all sm:min-w-[138px] sm:rounded-[1.5rem] sm:px-4",
                        active
                          ? "border-white/22 bg-white/18 text-white shadow-[0_20px_52px_rgba(15,23,42,0.22)]"
                          : "border-white/10 bg-white/8 text-white/88 hover:bg-white/12"
                      )}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
                        {getTripDayLabel(entry.time, i18n.language, t)}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">{formatTripTime(entry.time, i18n.language)}</p>
                      <EntryIcon className={cn("mt-4 h-7 w-7", active ? "text-white" : entryVisual.iconClass)} />
                      <p className="mt-4 text-xl font-semibold tracking-tight text-white sm:text-2xl">{formatTemperature(entry.temperatureC)}</p>
                      <p className="mt-1 text-xs leading-5 text-white/64">{entry.weatherLabel}</p>
                      <div className="mt-4 flex items-center justify-between gap-2 text-xs text-white/60">
                        <span className="inline-flex items-center gap-1">
                          <Umbrella className="h-3.5 w-3.5" />
                          {entry.precipitationProbability ?? 0}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-[1.35rem] border border-dashed border-white/12 bg-white/6 px-4 py-6 text-sm text-white/64 sm:rounded-[1.5rem]">
                {t("page.emptyTimeline")}
              </div>
            )}
          </Card>

          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="hidden typography-label text-white/56 md:block">{t("page.dailyTitle")}</p>
                <h2 className="text-base font-semibold text-white sm:text-lg lg:text-xl">{t("page.dailyHeadline")}</h2>
                <p className="mt-2 hidden text-xs leading-6 text-white/68 md:block md:text-sm">{t("page.dailyDescription")}</p>
              </div>
            </div>

            {weather.dailyForecast.length > 0 ? (
              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {weather.dailyForecast.map((entry) => {
                  const active = selectedDaily?.date === entry.date;
                  const entryVisual = getWeatherVisual(entry.weatherCode, true);
                  const EntryIcon = entryVisual.icon;

                  return (
                    <div
                      key={entry.date}
                      className={cn(
                        "rounded-[1.35rem] border px-4 py-4 sm:rounded-[1.55rem]",
                        active ? "border-white/20 bg-white/16" : "border-white/10 bg-white/8"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/52">
                            {formatTripWeekday(entry.date, i18n.language)}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">{formatTripMonthDay(entry.date, i18n.language)}</p>
                        </div>
                        <EntryIcon className={cn("h-6 w-6", entryVisual.iconClass)} />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-white">{entry.weatherLabel}</p>
                      <p className="mt-2 text-sm leading-6 text-white/64">{entry.suggestion}</p>

                      <div className="mt-4 grid gap-2">
                        <MiniMetricTile
                          label={t("labels.highLow")}
                          value={`${formatTemperature(entry.temperatureMaxC)} / ${formatTemperature(entry.temperatureMinC)}`}
                        />
                        <MiniMetricTile label={t("labels.rain")} value={`${entry.precipitationProbabilityMax ?? 0}%`} />
                        <MiniMetricTile
                          label={t("labels.wind")}
                          value={entry.windSpeedKmhMax ? `${Math.round(entry.windSpeedKmhMax)} km/h` : "--"}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-[1.35rem] border border-dashed border-white/12 bg-white/6 px-4 py-6 text-sm text-white/64 sm:rounded-[1.5rem]">
                {t("page.emptyDaily")}
              </div>
            )}
          </Card>
        </div>

        <div className="order-1 min-w-0 space-y-5 xl:order-2 xl:space-y-6">
          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <p className="hidden typography-label text-white/56 md:block">{t("page.stopTitle")}</p>
            <h2 className="text-base font-semibold text-white sm:text-lg lg:text-xl">{t("page.stopHeadline")}</h2>
            <p className="mt-2 hidden text-xs leading-6 text-white/68 md:block md:text-sm">{t("page.stopDescription")}</p>
            <div className="mt-5 grid gap-3">
              {stops.map((stop) => {
                const active = stop.id === selectedStopId;

                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => onSelectStop(stop.id)}
                    className={cn(
                      "grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 rounded-[1.25rem] border px-3 py-3 text-left transition-all sm:grid-cols-[72px_minmax(0,1fr)] sm:rounded-[1.45rem]",
                      active
                        ? "border-white/20 bg-white/16 text-white shadow-[0_18px_42px_rgba(15,23,42,0.2)]"
                        : "border-white/10 bg-white/8 text-white/88 hover:bg-white/12"
                    )}
                  >
                    <img src={stop.coverImageUrl} alt={stop.locationLabel} className="h-14 w-16 rounded-[0.95rem] object-cover sm:h-16 sm:w-[72px] sm:rounded-[1.1rem]" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{stop.shortLabel}</p>
                      <p className="mt-1 truncate text-sm text-white/60">{stop.locationLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <p className="hidden typography-label text-white/56 md:block">{t("page.metricsTitle")}</p>
            <h2 className="text-base font-semibold text-white sm:text-lg lg:text-xl">{t("page.metricsHeadline")}</h2>

            <div className="mt-5 grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-1">
              <MetricRow
                icon={<Clock3 className="h-4 w-4 text-white/76" />}
                label={t("page.forecastFor")}
                value={selectedWhenLabel}
              />
              <MetricRow
                icon={<MapPin className="h-4 w-4 text-white/76" />}
                label={t("page.locationMetric")}
                value={locationLabel}
              />
              <MetricRow
                icon={<Umbrella className="h-4 w-4 text-white/76" />}
                label={t("labels.bestWindow")}
                value={selectedActivity?.label ?? t("page.noBestWindow")}
              />
              <MetricRow
                icon={<Wind className="h-4 w-4 text-white/76" />}
                label={t("labels.wind")}
                value={selectedForecast?.windSpeedKmh ? `${Math.round(selectedForecast.windSpeedKmh)} km/h` : "--"}
              />
            </div>

            <div className="mt-5 rounded-[1.35rem] border border-white/10 bg-white/8 p-4 sm:rounded-[1.55rem]">
              <div className="flex items-center gap-2 text-white/76">
                <Sparkles className="h-4 w-4" />
                <p className="typography-label text-white/56">{t("page.guidanceTitle")}</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/82">{selectedForecast?.suggestion || weather.suggestion}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-2 rounded-[1.2rem] border border-white/10 bg-white/8 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-3 sm:rounded-[1.35rem]">
      <span className="inline-flex items-center gap-2 text-sm text-white/64">
        {icon}
        {label}
      </span>
      <strong className="max-w-full break-words text-left text-sm font-semibold text-white lg:text-right">{value}</strong>
    </div>
  );
}

function MiniMetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[0.95rem] border border-white/10 bg-black/10 px-3 py-2.5 sm:rounded-[1rem]">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/48">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function WeatherHighlightRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-[1rem] border border-white/10 bg-black/10 px-4 py-3 sm:rounded-[1.2rem]">
      <span className="inline-flex items-center gap-2 text-sm text-white/62">
        {icon}
        {label}
      </span>
      <p className="mt-2 break-words text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function WeatherExperienceState({
  action = null,
  kind,
  message,
  title,
}: {
  action?: ReactNode;
  kind: "loading" | "error";
  message: string;
  title: string;
}) {
  return (
    <Card className="rounded-[1.7rem] border-white/10 bg-slate-950/92 p-6 text-white shadow-[0_32px_90px_rgba(15,23,42,0.3)] sm:rounded-[2.1rem] sm:p-8">
      <div className="mx-auto max-w-xl text-center">
        <div
          className={cn(
            "mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/10",
            kind === "loading" ? "bg-white/10 text-white" : "bg-white/10 text-white"
          )}
        >
          {kind === "loading" ? <Clock3 className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-white">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-white/68">{message}</p>
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </Card>
  );
}

function getWeatherMotionScene(code: number, windSpeedKmh: number | null): WeatherMotionScene {
  if (code >= 95) {
    return "storm";
  }

  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return "snow";
  }

  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return "rain";
  }

  if ((windSpeedKmh ?? 0) >= 22) {
    return "wind";
  }

  if (code === 45 || code === 48 || code === 3) {
    return "cloud";
  }

  return "clear";
}

function WeatherAtmosphere({
  reducedMotion,
  scene,
}: {
  reducedMotion: boolean | null;
  scene: WeatherMotionScene;
}) {
  if (reducedMotion) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {(scene === "clear" || scene === "cloud") && <SunGlow />}
      {(scene === "rain" || scene === "storm") && <RainStreaks storm={scene === "storm"} />}
      {scene === "snow" && <Snowfall />}
      {(scene === "wind" || scene === "cloud" || scene === "storm") && <WindDrift />}
    </div>
  );
}

function SunGlow() {
  return (
    <>
      <motion.div
        className="absolute right-[10%] top-[10%] h-28 w-28 rounded-full bg-amber-100/40 blur-3xl"
        animate={{ opacity: [0.45, 0.7, 0.45], scale: [1, 1.08, 1] }}
        transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
      />
      <motion.div
        className="absolute right-[12%] top-[12%] h-20 w-20 rounded-full border border-white/18 bg-amber-100/55"
        animate={{ y: [0, -8, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
      />
    </>
  );
}

function RainStreaks({ storm = false }: { storm?: boolean }) {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => (
        <motion.span
          key={index}
          className={cn(
            "absolute top-[-20%] h-20 w-px rounded-full bg-white/28",
            storm ? "opacity-80" : "opacity-55"
          )}
          style={{ left: `${12 + index * 10}%` }}
          animate={{ y: ["0%", "180%"], x: [0, -12] }}
          transition={{
            duration: storm ? 0.8 : 1.15,
            ease: "linear",
            repeat: Infinity,
            delay: index * 0.08,
          }}
        />
      ))}
      {storm ? (
        <motion.div
          className="absolute right-[8%] top-[14%] h-24 w-24 rounded-full bg-fuchsia-200/18 blur-3xl"
          animate={{ opacity: [0.1, 0.4, 0.12] }}
          transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity }}
        />
      ) : null}
    </>
  );
}

function Snowfall() {
  return (
    <>
      {Array.from({ length: 10 }).map((_, index) => (
        <motion.span
          key={index}
          className="absolute top-[-10%] h-2.5 w-2.5 rounded-full bg-white/65"
          style={{ left: `${8 + index * 8}%` }}
          animate={{ y: ["0%", "155%"], x: [0, index % 2 === 0 ? 16 : -14], opacity: [0, 1, 0.8, 0] }}
          transition={{
            duration: 4.8,
            ease: "easeInOut",
            repeat: Infinity,
            delay: index * 0.22,
          }}
        />
      ))}
    </>
  );
}

function WindDrift() {
  return (
    <>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className="absolute left-[-20%] rounded-full bg-white/10 blur-xl"
          style={{
            top: `${18 + index * 16}%`,
            height: index === 1 ? "1rem" : "0.75rem",
            width: `${8 + index * 3}rem`,
          }}
          animate={{ x: ["0%", "155%"], opacity: [0, 0.42, 0] }}
          transition={{
            duration: 8 + index,
            ease: "easeInOut",
            repeat: Infinity,
            delay: index * 1.25,
          }}
        />
      ))}
    </>
  );
}
