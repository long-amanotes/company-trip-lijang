import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Clock3,
  Droplets,
  Eye,
  Gauge,
  Sparkles,
  Sunrise,
  Thermometer,
  Wind as WindIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TripWeatherStop } from "@/modules/home/lib/trip-config";
import { WeatherArt, WeatherBadgeGlyph } from "@/modules/weather/components/WeatherArt";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";
import {
  buildActivityForecasts,
  formatTripMonthDayLong,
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
  "min-w-0 overflow-hidden rounded-[1.7rem] border border-border/60 bg-card/80 text-card-foreground shadow-[var(--surface-shadow)] backdrop-blur-2xl supports-[backdrop-filter]:bg-card/72 sm:rounded-[2rem]";

type ForecastMode = "hourly" | "weekly";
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
  const [forecastMode, setForecastMode] = useState<ForecastMode>("hourly");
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
  const visual = getWeatherVisual(
    selectedForecast?.weatherCode ?? weather.weatherCode,
    selectedForecast?.isDay ?? true,
    selectedForecast?.windSpeedKmh ?? weather.windSpeedKmh
  );
  const locationLabel = weather.locationLabel || selectedStop.locationLabel;
  const selectedWhenLabel = selectedForecast
    ? `${getTripDayLabel(selectedForecast.time, i18n.language, t)} · ${formatTripTime(selectedForecast.time, i18n.language)}`
    : t("relative.now");
  const scene = getWeatherMotionScene(
    selectedForecast?.weatherCode ?? weather.weatherCode,
    selectedForecast?.windSpeedKmh ?? weather.windSpeedKmh
  );
  const rainfallMm = selectedForecast?.precipitationMm ?? weather.precipitationMm;
  const apparentTemperature =
    selectedForecast?.apparentTemperatureC ??
    weather.apparentTemperatureC ??
    selectedDaily?.apparentTemperatureMaxC ??
    selectedDaily?.apparentTemperatureMinC ??
    null;
  const humidityPercent = selectedForecast?.humidityPercent ?? weather.humidityPercent;
  const pressureHpa = selectedForecast?.pressureHpa ?? weather.pressureHpa;
  const visibilityKm = selectedForecast?.visibilityKm ?? weather.visibilityKm;

  return (
    <div className="relative isolate mx-auto max-w-6xl overflow-hidden">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 text-white sm:rounded-[2.4rem]">
        <div className={cn("absolute inset-0 bg-gradient-to-br", visual.heroGradientClass)} />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.2),transparent_25%),linear-gradient(180deg,rgba(2,6,23,0.06),rgba(2,6,23,0.78))]" />
        <div className="absolute inset-x-[8%] top-[14%] h-48 rounded-full bg-white/10 blur-3xl sm:h-56" />
        <div className="absolute inset-x-0 bottom-[-12%] h-56 bg-[radial-gradient(circle_at_bottom,rgba(116,76,255,0.3),transparent_54%)]" />
        <div className="absolute inset-0 opacity-35 mix-blend-screen">
          <img src={selectedStop.coverImageUrl} alt="" className="h-full w-full object-cover" />
        </div>
        <WeatherAtmosphere reducedMotion={prefersReducedMotion} scene={scene} />

        <div className="relative p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/68">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-1.5 backdrop-blur-xl">
              <WeatherBadgeGlyph isDay={selectedForecast?.isDay ?? true} />
              <span>{t("page.heroTag")}</span>
            </div>
            <span>{t("page.updated", { time: formatTripTime(weather.updatedAt, i18n.language) })}</span>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-end">
            <div className="text-center xl:text-left">
              <p className="typography-label text-white/62">{locationLabel}</p>
              <h1 className="mt-4 font-display text-5xl font-semibold leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
                {formatTemperature(selectedForecast?.temperatureC ?? weather.temperatureC)}
              </h1>
              <p className="mt-3 text-xl font-semibold text-white/92 sm:text-2xl">{selectedForecast?.weatherLabel ?? weather.weatherLabel}</p>
              <p className="mt-3 text-sm leading-6 text-white/72 sm:text-base">{selectedWhenLabel}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 xl:justify-start">
                <HeroSummaryPill
                  icon={<CalendarDays className="h-4 w-4 text-white/78" />}
                  label={t("labels.highLow")}
                  value={`${formatTemperature(selectedDaily?.temperatureMaxC ?? weather.tempMaxC)} / ${formatTemperature(selectedDaily?.temperatureMinC ?? weather.tempMinC)}`}
                />
                <HeroSummaryPill
                  icon={<Droplets className="h-4 w-4 text-cyan-200" />}
                  label={t("labels.rain")}
                  value={`${selectedForecast?.precipitationProbability ?? selectedDaily?.precipitationProbabilityMax ?? weather.precipitationProbabilityMax ?? 0}%`}
                />
                <HeroSummaryPill
                  icon={<Sparkles className="h-4 w-4 text-white/78" />}
                  label={t("labels.bestWindow")}
                  value={selectedActivity?.label ?? t("page.noBestWindow")}
                />
              </div>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/76 xl:mx-0">{selectedForecast?.suggestion || weather.suggestion}</p>
            </div>

            <div className="relative overflow-hidden rounded-[1.85rem] border border-white/14 bg-[linear-gradient(180deg,rgba(255,255,255,0.2),rgba(255,255,255,0.07))] p-4 shadow-[0_28px_80px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-[24px] sm:p-5">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_35%),linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))]" />
              <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]" />

              <div className="relative flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="typography-label text-white/58">{t("page.heroLocationLabel")}</p>
                  <p className="mt-2 truncate text-lg font-semibold text-white">{locationLabel}</p>
                </div>
                <div className="rounded-[1.4rem] border border-white/14 bg-white/8 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                  <WeatherArt
                    isDay={selectedForecast?.isDay ?? true}
                    kind={visual.kind}
                    precipitationProbability={selectedForecast?.precipitationProbability}
                    size="hero"
                  />
                </div>
              </div>

              <div className="relative mt-5 grid gap-3 sm:grid-cols-2">
                <HeroCallout label={t("page.forecastFor")} value={selectedWhenLabel} />
                <HeroCallout label={t("labels.wind")} value={selectedForecast?.windSpeedKmh ? `${Math.round(selectedForecast.windSpeedKmh)} km/h` : "--"} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.18fr)_minmax(320px,0.82fr)] xl:items-start xl:gap-6">
        <div className="order-2 min-w-0 space-y-5 xl:order-1">
          {activityForecasts.length > 0 ? (
            <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="hidden typography-label text-muted-foreground md:block">{t("page.metricsTitle")}</p>
                  <h2 className="text-base font-semibold text-card-foreground sm:text-lg">{t("page.metricsHeadline")}</h2>
                </div>
                <p className="text-xs text-muted-foreground">{selectedActivity?.whenLabel ?? selectedWhenLabel}</p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                {activityForecasts.map((option) => {
                  const active = option.forecast.time === selectedForecast?.time;
                  const optionVisual = getWeatherVisual(option.forecast.weatherCode, option.forecast.isDay, option.forecast.windSpeedKmh);

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedForecastTime(option.forecast.time)}
                      className={cn(
                        "rounded-[1.45rem] border px-4 py-4 text-left transition-all",
                        active
                          ? "border-primary/22 bg-primary/10 shadow-[0_18px_36px_rgba(91,74,186,0.16)]"
                          : "border-border/55 bg-background/48 hover:bg-accent/45"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-card-foreground">{option.label}</span>
                        <WeatherArt
                          className="h-11 w-11 rounded-[16px]"
                          isDay={option.forecast.isDay}
                          kind={optionVisual.kind}
                          precipitationProbability={option.forecast.precipitationProbability}
                          size="chip"
                        />
                      </div>
                      <p className="mt-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">{option.whenLabel}</p>
                      <p className="mt-2 text-base font-semibold text-card-foreground">
                        {formatTemperature(option.forecast.temperatureC)} · {option.forecast.weatherLabel}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="hidden typography-label text-muted-foreground md:block">{t("page.timelineTitle")}</p>
                <h2 className="text-base font-semibold text-card-foreground sm:text-lg lg:text-xl">{t("page.timelineHeadline")}</h2>
                <p className="mt-2 hidden max-w-2xl text-xs leading-6 text-muted-foreground md:block md:text-sm">{t("page.timelineDescription")}</p>
              </div>
              <ForecastSegmentedControl
                hourlyLabel={t("page.hourlyTab")}
                mode={forecastMode}
                weeklyLabel={t("page.weeklyTab")}
                onChange={setForecastMode}
              />
            </div>

            <div className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{selectedWhenLabel}</div>

            {forecastMode === "hourly" ? (
              hourlyForecast.length > 0 ? (
                <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
                  {hourlyForecast.map((entry) => {
                    const active = entry.time === selectedForecast?.time;
                    const entryVisual = getWeatherVisual(entry.weatherCode, entry.isDay, entry.windSpeedKmh);

                    return (
                      <button
                        key={entry.time}
                        type="button"
                        onClick={() => setSelectedForecastTime(entry.time)}
                        className={cn(
                          "min-w-[84px] rounded-[2rem] border px-3 py-4 text-center transition-all sm:min-w-[92px]",
                          active
                            ? "border-primary/35 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--primary)_32%,var(--card)_68%),color-mix(in_srgb,var(--primary)_18%,var(--card)_82%))] text-card-foreground shadow-[0_20px_48px_rgba(91,74,186,0.24)]"
                            : "border-border/55 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--card)_84%,transparent),color-mix(in_srgb,var(--muted)_72%,transparent))] text-card-foreground hover:bg-accent/45"
                        )}
                      >
                        <p className="text-sm font-semibold text-card-foreground">{active ? t("relative.now") : formatTripTime(entry.time, i18n.language)}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{getTripDayLabel(entry.time, i18n.language, t)}</p>
                        <WeatherArt
                          className="mx-auto mt-4"
                          isDay={entry.isDay}
                          kind={entryVisual.kind}
                          precipitationProbability={entry.precipitationProbability}
                          size="card"
                        />
                        <p className="mt-4 text-2xl font-semibold tracking-tight text-card-foreground">{formatTemperature(entry.temperatureC)}</p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EmptyForecast>{t("page.emptyTimeline")}</EmptyForecast>
              )
            ) : weather.dailyForecast.length > 0 ? (
              <div className="-mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
                {weather.dailyForecast.map((entry) => {
                  const active = selectedDaily?.date === entry.date;
                  const entryVisual = getWeatherVisual(entry.weatherCode, true, entry.windSpeedKmhMax);

                  return (
                    <div
                      key={entry.date}
                      className={cn(
                        "min-w-[92px] rounded-[2rem] border px-3 py-4 text-center",
                        active
                          ? "border-primary/28 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--primary)_20%,var(--card)_80%),color-mix(in_srgb,var(--primary)_12%,var(--card)_88%))]"
                          : "border-border/55 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--card)_84%,transparent),color-mix(in_srgb,var(--muted)_72%,transparent))]"
                      )}
                    >
                      <p className="text-sm font-semibold uppercase text-card-foreground">{formatTripWeekday(entry.date, i18n.language)}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{formatTripMonthDayLong(entry.date, i18n.language)}</p>
                      <WeatherArt className="mx-auto mt-4" isDay kind={entryVisual.kind} precipitationProbability={entry.precipitationProbabilityMax} size="card" />
                      <p className="mt-4 text-2xl font-semibold tracking-tight text-card-foreground">{formatTemperature(entry.temperatureMaxC)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatTemperature(entry.temperatureMinC)}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyForecast>{t("page.emptyDaily")}</EmptyForecast>
            )}
          </Card>
        </div>

        <div className="order-1 min-w-0 space-y-5 xl:order-2">
          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <p className="hidden typography-label text-muted-foreground md:block">{t("page.stopTitle")}</p>
            <h2 className="text-base font-semibold text-card-foreground sm:text-lg lg:text-xl">{t("page.stopHeadline")}</h2>
            <p className="mt-2 hidden text-xs leading-6 text-muted-foreground md:block md:text-sm">{t("page.stopDescription")}</p>
            <div className="mt-5 grid gap-3">
              {stops.map((stop) => {
                const active = stop.id === selectedStopId;

                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => onSelectStop(stop.id)}
                    className={cn(
                      "grid grid-cols-[70px_minmax(0,1fr)] items-center gap-3 rounded-[1.45rem] border px-3 py-3 text-left transition-all",
                      active
                        ? "border-primary/25 bg-primary/10 text-card-foreground shadow-[0_16px_32px_rgba(91,74,186,0.16)]"
                        : "border-border/55 bg-background/50 text-card-foreground hover:bg-accent/45"
                    )}
                  >
                    <img src={stop.coverImageUrl} alt={stop.locationLabel} className="h-16 w-[70px] rounded-[1.1rem] object-cover" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-card-foreground">{stop.shortLabel}</p>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{stop.locationLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className={cn(glassPanelClass, "p-4 sm:p-5")}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="hidden typography-label text-muted-foreground md:block">{t("page.currentAt", { location: locationLabel, when: selectedWhenLabel })}</p>
                <h2 className="text-base font-semibold text-card-foreground sm:text-lg lg:text-xl">{t("page.forecastFor")}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{selectedForecast?.suggestion || weather.suggestion}</p>
              </div>
              <WeatherArt
                className="h-14 w-14 rounded-[20px]"
                isDay={selectedForecast?.isDay ?? true}
                kind={visual.kind}
                precipitationProbability={selectedForecast?.precipitationProbability}
                size="card"
              />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <OverviewRow label={t("page.forecastFor")} value={selectedWhenLabel} />
              <OverviewRow label={t("page.locationMetric")} value={locationLabel} />
              <OverviewRow label={t("labels.bestWindow")} value={selectedActivity?.label ?? t("page.noBestWindow")} />
              <OverviewRow
                label={t("labels.wind")}
                value={selectedForecast?.windSpeedKmh ? `${Math.round(selectedForecast.windSpeedKmh)} km/h` : "--"}
              />
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-3 min-[540px]:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          eyebrow={t("labels.uvIndex")}
          icon={<Sparkles className="h-4 w-4 text-muted-foreground" />}
          subtitle={getUvDescriptor(selectedDaily?.uvIndexMax ?? weather.uvIndexMax, t)}
          value={formatNumberValue(selectedDaily?.uvIndexMax ?? weather.uvIndexMax)}
          visual={<GradientMeter progress={Math.min((selectedDaily?.uvIndexMax ?? weather.uvIndexMax ?? 0) / 11, 1)} />}
        />
        <MetricCard
          eyebrow={t("labels.sunrise")}
          icon={<Sunrise className="h-4 w-4 text-muted-foreground" />}
          subtitle={
            weather.sunset
              ? t("metrics.sunsetAt", { time: formatTripTime(weather.sunset, i18n.language) })
              : weather.suggestion
          }
          value={weather.sunrise ? formatTripTime(weather.sunrise, i18n.language) : "--"}
          visual={<SunArc />}
        />
        <MetricCard
          eyebrow={t("labels.wind")}
          icon={<WindIcon className="h-4 w-4 text-muted-foreground" />}
          subtitle={selectedWhenLabel}
          value={selectedForecast?.windSpeedKmh ? `${Math.round(selectedForecast.windSpeedKmh)} km/h` : "--"}
          visual={<CompassVisual progress={clampProgress((selectedForecast?.windSpeedKmh ?? weather.windSpeedKmh ?? 0) / 50)} />}
        />
        <MetricCard
          eyebrow={t("labels.rainfall")}
          icon={<Droplets className="h-4 w-4 text-cyan-200" />}
          subtitle={t("metrics.selectedHour")}
          value={formatMillimeters(rainfallMm)}
          visual={<GradientMeter progress={clampProgress((rainfallMm ?? 0) / 8)} />}
        />
        <MetricCard
          eyebrow={t("labels.feelsLike")}
          icon={<Thermometer className="h-4 w-4 text-muted-foreground" />}
          subtitle={selectedForecast?.weatherLabel ?? weather.weatherLabel}
          value={formatTemperature(apparentTemperature)}
          visual={<GradientMeter progress={temperatureToProgress(apparentTemperature)} />}
        />
        <MetricCard
          eyebrow={t("labels.humidity")}
          icon={<Droplets className="h-4 w-4 text-muted-foreground" />}
          subtitle={getHumidityDescriptor(humidityPercent, t)}
          value={formatPercent(humidityPercent)}
          visual={<GradientMeter progress={clampProgress((humidityPercent ?? 0) / 100)} />}
        />
        <MetricCard
          eyebrow={t("labels.visibility")}
          icon={<Eye className="h-4 w-4 text-muted-foreground" />}
          subtitle={getVisibilityDescriptor(visibilityKm, t)}
          value={formatKilometers(visibilityKm)}
          visual={<GradientMeter progress={clampProgress((visibilityKm ?? 0) / 15)} />}
        />
        <MetricCard
          eyebrow={t("labels.pressure")}
          icon={<Gauge className="h-4 w-4 text-muted-foreground" />}
          subtitle={getPressureDescriptor(pressureHpa, t)}
          value={formatPressure(pressureHpa)}
          visual={<GradientMeter progress={pressureToProgress(pressureHpa)} />}
        />
      </div>
    </div>
  );
}

function HeroSummaryPill({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-2 backdrop-blur-xl">
      {icon}
      <span className="text-sm font-semibold text-white">{value}</span>
      <span className="text-xs uppercase tracking-[0.16em] text-white/50">{label}</span>
    </div>
  );
}

function HeroCallout({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.35rem] border border-white/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.05))] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.16em] text-white/52">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function OverviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.2rem] border border-border/55 bg-background/52 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-semibold text-card-foreground">{value}</p>
    </div>
  );
}

function ForecastSegmentedControl({
  hourlyLabel,
  mode,
  onChange,
  weeklyLabel,
}: {
  hourlyLabel: string;
  mode: ForecastMode;
  onChange: (value: ForecastMode) => void;
  weeklyLabel: string;
}) {
  return (
    <div className="w-full rounded-[1.1rem] border border-border/60 bg-muted/45 p-1 sm:w-auto">
      <div className="grid grid-cols-2 gap-1">
        {([
          ["hourly", hourlyLabel],
          ["weekly", weeklyLabel],
        ] as const).map(([value, label]) => {
          const active = mode === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              className={cn(
                "rounded-[0.95rem] px-4 py-2.5 text-sm font-semibold transition-colors",
                active ? "bg-background/88 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({
  eyebrow,
  icon,
  subtitle,
  value,
  visual,
}: {
  eyebrow: string;
  icon: ReactNode;
  subtitle: string;
  value: string;
  visual: ReactNode;
}) {
  return (
    <Card className={cn(glassPanelClass, "p-4")}>
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
      </div>
      <p className="mt-4 text-4xl font-semibold tracking-tight text-card-foreground">{value}</p>
      <p className="mt-2 min-h-10 text-sm leading-6 text-muted-foreground">{subtitle}</p>
      <div className="mt-4">{visual}</div>
    </Card>
  );
}

function GradientMeter({ progress }: { progress: number }) {
  return (
    <div className="space-y-3">
      <div className="h-1.5 overflow-hidden rounded-full bg-border/70">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#7ed3fc_0%,#60a5fa_35%,#c084fc_70%,#f472b6_100%)]"
          style={{ width: `${Math.max(8, progress * 100)}%` }}
        />
      </div>
      <div className="h-px bg-border/70" />
    </div>
  );
}

function SunArc() {
  return (
    <div className="relative h-16 overflow-hidden rounded-[1rem] border border-border/60 bg-muted/40">
      <div className="absolute inset-x-4 bottom-4 h-8 rounded-[999px] border-t border-border/80" />
      <div className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[#d9d4ff] shadow-[0_0_18px_rgba(217,212,255,0.95)]" />
      <div className="absolute inset-x-0 bottom-4 h-[2px] bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.7),rgba(244,114,182,0.7),transparent)]" />
    </div>
  );
}

function CompassVisual({ progress }: { progress: number }) {
  return (
    <div className="relative h-24">
      <div
        className="absolute left-1/2 top-0 h-24 w-24 -translate-x-1/2 rounded-full border border-border/60"
        style={{ backgroundImage: "conic-gradient(from 220deg, rgba(125,211,252,0.12), rgba(244,114,182,0.45), rgba(125,211,252,0.12))" }}
      />
      <div className="absolute left-1/2 top-3 h-16 w-16 -translate-x-1/2 rounded-full border border-border/60 bg-background/70" />
      <div
        className="absolute left-1/2 top-[14px] h-10 w-0.5 -translate-x-1/2 origin-bottom rounded-full bg-foreground shadow-[0_0_16px_rgba(255,255,255,0.35)]"
        style={{ transform: `translateX(-50%) rotate(${progress * 180 - 90}deg)` }}
      />
      <div className="absolute inset-x-0 top-[34px] text-center text-2xl font-semibold text-card-foreground">{Math.round(progress * 50)}</div>
      <div className="absolute inset-x-0 top-[60px] text-center text-xs uppercase tracking-[0.16em] text-muted-foreground">km/h</div>
    </div>
  );
}

function EmptyForecast({ children }: { children: ReactNode }) {
  return <div className="mt-4 rounded-[1.35rem] border border-dashed border-border/60 bg-muted/35 px-4 py-6 text-sm text-muted-foreground">{children}</div>;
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
    <Card className="rounded-[1.7rem] border-border/60 bg-card/88 p-6 text-card-foreground shadow-[var(--surface-shadow)] sm:rounded-[2.1rem] sm:p-8">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-muted/50 text-card-foreground">
          {kind === "loading" ? <Clock3 className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-card-foreground">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>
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
        className="absolute left-[8%] top-[18%] h-24 w-24 rounded-full bg-sky-200/20 blur-3xl"
        animate={{ opacity: [0.3, 0.55, 0.3], scale: [1, 1.06, 1] }}
        transition={{ duration: 7.5, ease: "easeInOut", repeat: Infinity }}
      />
    </>
  );
}

function RainStreaks({ storm }: { storm: boolean }) {
  return (
    <>
      {Array.from({ length: storm ? 18 : 14 }).map((_, index) => (
        <motion.span
          key={`rain-${index}`}
          className="absolute top-[-15%] h-20 w-px rounded-full bg-[linear-gradient(180deg,rgba(191,219,254,0),rgba(125,211,252,0.85),rgba(191,219,254,0))]"
          style={{ left: `${6 + index * 6}%`, opacity: storm ? 0.7 : 0.45 }}
          animate={{ y: ["0%", "140%"], opacity: storm ? [0.2, 0.9, 0.15] : [0.15, 0.6, 0.1] }}
          transition={{
            duration: storm ? 1.15 : 1.45,
            ease: "linear",
            repeat: Infinity,
            delay: index * 0.08,
          }}
        />
      ))}
      {storm ? (
        <motion.div
          className="absolute inset-0 bg-white/10"
          animate={{ opacity: [0, 0.16, 0, 0.08, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 2.4 }}
        />
      ) : null}
    </>
  );
}

function Snowfall() {
  return (
    <>
      {Array.from({ length: 18 }).map((_, index) => (
        <motion.span
          key={`snow-${index}`}
          className="absolute top-[-8%] h-2 w-2 rounded-full bg-white/85"
          style={{ left: `${5 + index * 5}%` }}
          animate={{ y: ["0%", "120%"], x: [0, index % 2 === 0 ? 10 : -10, 0], opacity: [0.2, 0.85, 0.15] }}
          transition={{ duration: 4.8, ease: "easeInOut", repeat: Infinity, delay: index * 0.14 }}
        />
      ))}
    </>
  );
}

function WindDrift() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
        <motion.div
          key={`wind-${index}`}
          className="absolute h-px rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(191,219,254,0.5),rgba(255,255,255,0))]"
          style={{
            left: `${12 + index * 18}%`,
            top: `${18 + index * 16}%`,
            width: `${90 + index * 22}px`,
          }}
          animate={{ x: [0, 24, 0], opacity: [0.12, 0.35, 0.12] }}
          transition={{ duration: 5.6 + index, ease: "easeInOut", repeat: Infinity }}
        />
      ))}
    </>
  );
}

function clampProgress(value: number) {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

function temperatureToProgress(value: number | null) {
  if (value == null) {
    return 0.12;
  }

  return clampProgress((value + 10) / 40);
}

function pressureToProgress(value: number | null) {
  if (value == null) {
    return 0.12;
  }

  return clampProgress((value - 980) / 60);
}

function formatMillimeters(value: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "--";
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} mm`;
}

function formatPercent(value: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)}%`;
}

function formatKilometers(value: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "--";
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)} km`;
}

function formatPressure(value: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)} hPa`;
}

function formatNumberValue(value: number | null) {
  if (value == null || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)}`;
}

function getUvDescriptor(value: number | null, t: (key: string) => string) {
  if (value == null) {
    return t("metrics.notAvailable");
  }

  if (value <= 2) {
    return t("metrics.uvLow");
  }

  if (value <= 5) {
    return t("metrics.uvModerate");
  }

  if (value <= 7) {
    return t("metrics.uvHigh");
  }

  if (value <= 10) {
    return t("metrics.uvVeryHigh");
  }

  return t("metrics.uvExtreme");
}

function getHumidityDescriptor(value: number | null, t: (key: string) => string) {
  if (value == null) {
    return t("metrics.notAvailable");
  }

  if (value < 35) {
    return t("metrics.humidityDry");
  }

  if (value <= 65) {
    return t("metrics.humidityComfortable");
  }

  return t("metrics.humidityHumid");
}

function getVisibilityDescriptor(value: number | null, t: (key: string) => string) {
  if (value == null) {
    return t("metrics.notAvailable");
  }

  if (value >= 10) {
    return t("metrics.visibilityGreat");
  }

  if (value >= 5) {
    return t("metrics.visibilityFair");
  }

  return t("metrics.visibilityLow");
}

function getPressureDescriptor(value: number | null, t: (key: string) => string) {
  if (value == null) {
    return t("metrics.notAvailable");
  }

  if (value < 1005) {
    return t("metrics.pressureLow");
  }

  if (value > 1020) {
    return t("metrics.pressureHigh");
  }

  return t("metrics.pressureStable");
}
