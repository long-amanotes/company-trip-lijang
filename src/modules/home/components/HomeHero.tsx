import { CloudSun, MapPin } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { TRIP_DATE_RANGE_LABEL, TRIP_DESTINATION, TRIP_TITLE, getTripCountdown } from "@/modules/home/lib/trip-config";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

export function HomeHero({ weather }: { weather: WeatherSnapshot | null | undefined }) {
  const [countdown, setCountdown] = useState(() => getTripCountdown());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTripCountdown());
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="space-y-4">
      <div className="rounded-full border border-white/8 bg-white/[0.02] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Expedition Active
            </span>
            <span className="text-slate-700">|</span>
            <span>{TRIP_DATE_RANGE_LABEL}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-white">
              {countdown.hasStarted
                ? "Trip Live"
                : `${countdown.days} Days : ${String(countdown.hours).padStart(2, "0")} Hrs Remaining`}
            </span>
            <span className="text-slate-700">|</span>
            <span className="inline-flex items-center gap-1.5 text-primary">
              <CloudSun className="h-4 w-4" />
              {formatTemperature(weather?.temperatureC ?? null)} {weather?.locationLabel || "Lijiang"}
            </span>
          </div>
        </div>
      </div>

      <div className="trip-hero-strip flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold leading-none text-white md:text-3xl">{TRIP_TITLE}</h1>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.26em] text-slate-500">{TRIP_DATE_RANGE_LABEL}</p>
          </div>
          <div className="hidden h-8 w-px bg-white/10 sm:block" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-white">{countdown.days}</span>
              <span className="text-[10px] uppercase text-slate-500">Days</span>
            </div>
            <span className="text-slate-700">:</span>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-white">{String(countdown.hours).padStart(2, "0")}</span>
              <span className="text-[10px] uppercase text-slate-500">Hrs</span>
            </div>
            <span className="text-slate-700">:</span>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-white">{String(countdown.minutes).padStart(2, "0")}</span>
              <span className="text-[10px] uppercase text-slate-500">Min</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden items-center gap-2 text-sm text-slate-400 md:flex">
            <MapPin className="h-4 w-4 text-primary" />
            {TRIP_DESTINATION}
          </div>
          <div className="flex items-center gap-4 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
            <CloudSun className="h-5 w-5 text-primary" />
            <div>
              <div className="text-sm font-bold leading-none text-white">{formatTemperature(weather?.temperatureC ?? null)}</div>
              <div className={cn("mt-1 text-[10px] text-slate-500", "max-w-[160px] truncate")}>
                {weather?.weatherLabel || "Fetching weather..."} · {weather?.locationLabel || "Lijiang"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
