import type { WeatherHourlyForecast } from "@/modules/weather/lib/weatherMapper";
import { getWeatherArtKind, type WeatherArtKind } from "@/modules/weather/components/WeatherArt";

export const TRIP_TIMEZONE = "Asia/Shanghai";
const TRIP_DAY_PIVOT_HOUR = 12;
const ACTIVITY_SLOT_TOLERANCE_MS = 30 * 60 * 1000;

export const ACTIVITY_WINDOWS = [
  { id: "morning", hour: 8 },
  { id: "lateMorning", hour: 11 },
  { id: "afternoon", hour: 15 },
  { id: "evening", hour: 19 },
] as const;

export type ActivityWindowId = (typeof ACTIVITY_WINDOWS)[number]["id"];

export type ActivityForecastOption = {
  id: ActivityWindowId;
  forecast: WeatherHourlyForecast;
  label: string;
  relativeLabel: string;
  whenLabel: string;
};

export type WeatherVisual = {
  heroGradientClass: string;
  kind: WeatherArtKind;
  tintClass: string;
};

type TranslateWeather = (key: string, options?: Record<string, unknown>) => string;

export function getWeatherVisual(code: number, isDay: boolean, windSpeedKmh: number | null = null): WeatherVisual {
  const kind = getWeatherArtKind(code, windSpeedKmh);

  if (code >= 95) {
    return {
      heroGradientClass: "from-fuchsia-500/85 via-violet-500/55 to-slate-950",
      kind,
      tintClass: "bg-fuchsia-400/20",
    };
  }

  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      heroGradientClass: "from-cyan-100/90 via-sky-300/45 to-slate-950",
      kind,
      tintClass: "bg-sky-200/20",
    };
  }

  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      heroGradientClass: "from-cyan-400/85 via-sky-700/60 to-slate-950",
      kind,
      tintClass: "bg-cyan-300/20",
    };
  }

  if (code === 45 || code === 48) {
    return {
      heroGradientClass: "from-slate-300/60 via-slate-500/45 to-slate-950",
      kind,
      tintClass: "bg-slate-200/18",
    };
  }

  if (code === 1 || code === 2) {
    return {
      heroGradientClass: isDay ? "from-amber-300/90 via-sky-400/55 to-indigo-950" : "from-indigo-300/65 via-violet-400/35 to-slate-950",
      kind,
      tintClass: isDay ? "bg-amber-200/20" : "bg-violet-200/16",
    };
  }

  if (code === 3) {
    return {
      heroGradientClass: "from-slate-300/70 via-slate-500/45 to-slate-950",
      kind,
      tintClass: "bg-slate-200/18",
    };
  }

  return {
    heroGradientClass: isDay ? "from-amber-300/90 via-orange-400/55 to-sky-950" : "from-indigo-300/65 via-violet-500/35 to-slate-950",
    kind,
    tintClass: isDay ? "bg-amber-200/20" : "bg-indigo-200/16",
  };
}

function getTripDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T${String(TRIP_DAY_PIVOT_HOUR).padStart(2, "0")}:00:00+08:00`);
  }

  return new Date(value);
}

export function formatTripTime(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TRIP_TIMEZONE,
  }).format(getTripDate(value));
}

export function formatTripDayToken(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    month: "numeric",
    day: "numeric",
    timeZone: TRIP_TIMEZONE,
  }).format(getTripDate(value));
}

export function formatTripWeekday(value: string, locale: string, format: "long" | "short" = "short") {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    weekday: format,
    timeZone: TRIP_TIMEZONE,
  }).format(getTripDate(value));
}

export function formatTripMonthDay(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    month: "short",
    day: "numeric",
    timeZone: TRIP_TIMEZONE,
  }).format(getTripDate(value));
}

export function formatTripMonthDayLong(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    month: "short",
    day: "numeric",
    weekday: "short",
    timeZone: TRIP_TIMEZONE,
  }).format(getTripDate(value));
}

export function getTripHour(value: string) {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hour12: false,
      timeZone: TRIP_TIMEZONE,
    }).format(getTripDate(value))
  );
}

export function getTripRelativeLabel(value: string, t: TranslateWeather) {
  const diffMinutes = Math.max(0, Math.round((getTripDate(value).getTime() - Date.now()) / 60000));
  if (diffMinutes <= 20) {
    return t("relative.now");
  }

  if (diffMinutes < 60) {
    return t("relative.inMinutes", { count: diffMinutes });
  }

  return t("relative.inHours", { count: Math.round(diffMinutes / 60) });
}

export function getTripDayLabel(value: string, locale: string, t: TranslateWeather) {
  const now = new Date();
  const todayToken = formatTripDayToken(now.toISOString(), locale);
  const tomorrowToken = formatTripDayToken(new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(), locale);
  const targetToken = formatTripDayToken(value, locale);

  if (targetToken === todayToken) {
    return t("relative.today");
  }

  if (targetToken === tomorrowToken) {
    return t("relative.tomorrow");
  }

  return formatTripWeekday(value, locale, "short");
}

export function buildActivityForecasts(hourlyForecast: WeatherHourlyForecast[], locale: string, t: TranslateWeather) {
  return ACTIVITY_WINDOWS.map((slot) => {
    const forecast =
      hourlyForecast.find((entry) => {
        const entryTime = Date.parse(entry.time);
        return getTripHour(entry.time) === slot.hour && Number.isFinite(entryTime) && entryTime >= Date.now() - ACTIVITY_SLOT_TOLERANCE_MS;
      }) ??
      hourlyForecast.find((entry) => getTripHour(entry.time) === slot.hour);

    if (!forecast) {
      return null;
    }

    return {
      id: slot.id,
      forecast,
      label: t(`activityWindows.${slot.id}`),
      relativeLabel: getTripRelativeLabel(forecast.time, t),
      whenLabel: `${getTripDayLabel(forecast.time, locale, t)} · ${formatTripTime(forecast.time, locale)}`
    } satisfies ActivityForecastOption;
  }).filter((entry): entry is ActivityForecastOption => Boolean(entry));
}

export function isSameTripDay(left: string, right: string, locale: string) {
  return formatTripDayToken(left, locale) === formatTripDayToken(right, locale);
}
