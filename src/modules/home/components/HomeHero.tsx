import { AlertCircle, CloudSun, LoaderCircle, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { cn } from "@/lib/utils";
import { getTripCountdown } from "@/modules/home/lib/trip-config";
import { getWeatherPath } from "@/modules/weather/lib/weather-paths";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

export function HomeHero({
  error = null,
  loading = false,
  selectedStopId,
  weather
}: {
  error?: string | null;
  loading?: boolean;
  selectedStopId: string;
  weather: WeatherSnapshot | null | undefined;
}) {
  const { t } = useTranslation(["dashboard", "weather"]);
  const [countdown, setCountdown] = useState(() => getTripCountdown());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTripCountdown());
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section>
      <div className="trip-hero-strip grid gap-4 px-4 py-4 sm:px-5 lg:hidden">
        <div className="min-w-0">
          <h1 className="truncate font-display text-[1.75rem] font-semibold leading-none tracking-tight text-foreground sm:text-[1.9rem]">
            {t("dashboard:tripTitle")}
          </h1>
          <p className="mt-2 typography-label font-bold uppercase tracking-[0.24em] text-muted-foreground">
            {t("dashboard:tripDateRange")}
          </p>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <CountdownSummary countdown={countdown} />
          <WeatherChip
            compact
            error={error}
            loading={loading}
            selectedStopId={selectedStopId}
            weather={weather}
          />
        </div>
      </div>

      <div className="trip-hero-strip hidden px-6 py-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(280px,340px)] lg:items-center lg:gap-6 xl:px-8">
        <div className="min-w-0">
          <h1 className="truncate font-display text-[2.15rem] font-semibold leading-none tracking-tight text-foreground xl:text-[2.35rem]">
            {t("dashboard:tripTitle")}
          </h1>
          <p className="mt-2 typography-label font-bold uppercase tracking-[0.24em] text-muted-foreground">
            {t("dashboard:tripDateRange")}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <div className="h-10 w-px bg-border/80" />
          <CountdownSummary countdown={countdown} desktop />
        </div>

        <div className="flex min-w-0 items-center justify-end gap-4">
          <div className="hidden items-center gap-2 text-sm text-muted-foreground xl:flex">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="whitespace-nowrap">{t("dashboard:tripDestination")}</span>
          </div>
          <WeatherChip error={error} loading={loading} selectedStopId={selectedStopId} weather={weather} />
        </div>
      </div>
    </section>
  );
}

function CountdownSummary({
  countdown,
  desktop = false,
}: {
  countdown: ReturnType<typeof getTripCountdown>;
  desktop?: boolean;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[1.5rem] border border-border/70 bg-background/72 px-3 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.06)]",
        desktop ? "gap-3 px-4 py-3" : "gap-2 px-3 py-2.5"
      )}
    >
      <CountdownCell label="days" value={countdown.days} />
      <CountdownSeparator />
      <CountdownCell label="hrs" value={String(countdown.hours).padStart(2, "0")} />
      <CountdownSeparator />
      <CountdownCell label="min" value={String(countdown.minutes).padStart(2, "0")} />
    </div>
  );
}

function CountdownCell({ label, value }: { label: "days" | "hrs" | "min"; value: number | string }) {
  const { t } = useTranslation("dashboard");

  return (
    <div className="flex min-w-[2.7rem] flex-col items-center justify-center text-center">
      <span className="text-base font-bold leading-none text-foreground">{value}</span>
      <span className="mt-1 typography-label uppercase tracking-[0.16em] text-muted-foreground">{t(label)}</span>
    </div>
  );
}

function CountdownSeparator() {
  return <span className="pb-3 text-sm font-semibold text-muted-foreground">:</span>;
}

function WeatherChip({
  compact = false,
  error = null,
  loading = false,
  selectedStopId,
  weather,
}: {
  compact?: boolean;
  error?: string | null;
  loading?: boolean;
  selectedStopId: string;
  weather: WeatherSnapshot | null | undefined;
}) {
  const { t } = useTranslation(["dashboard", "weather"]);
  const hasWeather = Boolean(weather);
  const statusLabel = hasWeather
    ? `${weather?.weatherLabel || t("dashboard:fetchingWeather")} · ${weather?.locationLabel || t("dashboard:tripDestination")}`
    : error
      ? t("weather:status.errorTitle")
      : loading
        ? t("weather:status.loadingTitle")
        : t("dashboard:fetchingWeather");
  const WeatherIcon = error && !hasWeather ? AlertCircle : loading && !hasWeather ? LoaderCircle : CloudSun;

  return (
    <Link
      to={getWeatherPath(selectedStopId)}
      className={cn(
        "inline-flex min-h-11 items-center gap-3 rounded-full border border-border/80 bg-background/78 px-3 py-2 shadow-[0_12px_28px_rgba(15,23,42,0.06)] transition-colors hover:bg-accent/70",
        compact ? "w-full min-w-0 justify-start" : "min-w-[220px] justify-between"
      )}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
        <WeatherIcon className={cn("h-4 w-4", loading && !hasWeather ? "animate-spin" : "")} />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-bold leading-none text-foreground">{formatTemperature(weather?.temperatureC ?? null)}</div>
        <div className="mt-1 max-w-[10rem] truncate typography-label tracking-[0.14em] text-muted-foreground sm:max-w-[12rem]">
          {statusLabel}
        </div>
      </div>
    </Link>
  );
}
