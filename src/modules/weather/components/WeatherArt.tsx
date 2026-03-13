import {
  Cloud,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  MoonStar,
  SunMedium,
  Wind,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type WeatherArtKind = "clear" | "cloud" | "rain" | "snow" | "storm" | "wind";
type WeatherArtSize = "chip" | "card" | "hero";

const sizeClasses: Record<
  WeatherArtSize,
  {
    frame: string;
    orb: string;
    icon: string;
    accent: string;
    label: string;
  }
> = {
  chip: {
    frame: "h-10 w-10 rounded-[16px]",
    orb: "h-7 w-7 blur-xl",
    icon: "h-5 w-5",
    accent: "h-1.5 w-1.5",
    label: "text-[10px]",
  },
  card: {
    frame: "h-12 w-12 rounded-[18px]",
    orb: "h-10 w-10 blur-2xl",
    icon: "h-7 w-7",
    accent: "h-2 w-2",
    label: "text-[11px]",
  },
  hero: {
    frame: "h-28 w-28 rounded-[34px] sm:h-32 sm:w-32",
    orb: "h-24 w-24 blur-3xl sm:h-28 sm:w-28",
    icon: "h-14 w-14 sm:h-16 sm:w-16",
    accent: "h-3 w-3",
    label: "text-xs",
  },
};

export function getWeatherArtKind(code: number, windSpeedKmh: number | null = null): WeatherArtKind {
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

export function WeatherArt({
  className,
  isDay,
  kind,
  precipitationProbability,
  size = "card",
}: {
  className?: string;
  isDay: boolean;
  kind: WeatherArtKind;
  precipitationProbability?: number | null;
  size?: WeatherArtSize;
}) {
  const scale = sizeClasses[size];

  return (
    <div
      className={cn(
        "relative isolate flex shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.28),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.04))] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_20px_48px_rgba(15,23,42,0.22)]",
        scale.frame,
        className
      )}
    >
      <div className={cn("absolute rounded-full bg-white/18", scale.orb)} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_46%),linear-gradient(180deg,rgba(34,22,81,0.12),rgba(24,18,45,0.55))]" />

      <div className="relative">
        <WeatherGlyph iconClass={scale.icon} isDay={isDay} kind={kind} />
        {kind === "rain" || kind === "storm" ? (
          <div className="absolute inset-x-0 bottom-[-2px] flex items-center justify-center gap-1">
            <span className={cn("rounded-full bg-cyan-300/95 shadow-[0_0_14px_rgba(34,211,238,0.7)]", scale.accent)} />
            <span className={cn("rounded-full bg-sky-200/90 shadow-[0_0_14px_rgba(125,211,252,0.7)]", scale.accent)} />
            {size !== "chip" ? (
              <span className={cn("rounded-full bg-cyan-200/90 shadow-[0_0_14px_rgba(165,243,252,0.65)]", scale.accent)} />
            ) : null}
          </div>
        ) : null}
        {kind === "snow" ? (
          <div className="absolute inset-x-0 bottom-[-1px] flex items-center justify-center gap-1.5">
            <span className={cn("rounded-full bg-white/95", scale.accent)} />
            <span className={cn("rounded-full bg-sky-100/95", scale.accent)} />
          </div>
        ) : null}
        {kind === "wind" ? (
          <div className="absolute left-1/2 top-[66%] h-1 w-8 -translate-x-1/2 rounded-full bg-cyan-200/70 blur-[1px]" />
        ) : null}
      </div>

      {size !== "chip" && precipitationProbability != null ? (
        <span className={cn("absolute bottom-2 left-1/2 -translate-x-1/2 font-semibold tracking-[-0.2px] text-cyan-200", scale.label)}>
          {Math.round(precipitationProbability)}%
        </span>
      ) : null}
    </div>
  );
}

function WeatherGlyph({
  iconClass,
  isDay,
  kind,
}: {
  iconClass: string;
  isDay: boolean;
  kind: WeatherArtKind;
}) {
  if (kind === "storm") {
    return (
      <div className="relative">
        <CloudLightning className={cn(iconClass, "text-fuchsia-100 drop-shadow-[0_10px_24px_rgba(236,72,153,0.45)]")} strokeWidth={1.8} />
        <span className="absolute inset-x-0 top-[-10%] mx-auto h-4 w-4 rounded-full bg-fuchsia-300/45 blur-md" />
      </div>
    );
  }

  if (kind === "snow") {
    return <CloudSnow className={cn(iconClass, "text-sky-100 drop-shadow-[0_10px_24px_rgba(148,163,184,0.38)]")} strokeWidth={1.8} />;
  }

  if (kind === "rain") {
    return <CloudRain className={cn(iconClass, "text-cyan-100 drop-shadow-[0_10px_24px_rgba(34,211,238,0.35)]")} strokeWidth={1.8} />;
  }

  if (kind === "wind") {
    return <Wind className={cn(iconClass, "text-cyan-100 drop-shadow-[0_10px_24px_rgba(56,189,248,0.3)]")} strokeWidth={1.8} />;
  }

  if (kind === "cloud") {
    return <Cloud className={cn(iconClass, "text-slate-100 drop-shadow-[0_10px_24px_rgba(148,163,184,0.32)]")} strokeWidth={1.8} />;
  }

  return isDay ? (
    <CloudSun className={cn(iconClass, "text-amber-100 drop-shadow-[0_10px_24px_rgba(251,191,36,0.3)]")} strokeWidth={1.8} />
  ) : (
    <CloudMoon className={cn(iconClass, "text-indigo-100 drop-shadow-[0_10px_24px_rgba(129,140,248,0.32)]")} strokeWidth={1.8} />
  );
}

export function WeatherBadgeGlyph({
  className,
  isDay,
}: {
  className?: string;
  isDay: boolean;
}) {
  const Icon = isDay ? SunMedium : MoonStar;
  return <Icon className={cn("h-4 w-4 text-white/78", className)} strokeWidth={1.8} />;
}
