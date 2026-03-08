import { CloudSun, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";
import { getTripCountdown } from "@/modules/home/lib/trip-config";
import type { WeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

export function HomeHero({ weather }: { weather: WeatherSnapshot | null | undefined }) {
  const { t } = useTranslation("dashboard");
  const [countdown, setCountdown] = useState(() => getTripCountdown());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTripCountdown());
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section>
      <div className="trip-hero-strip flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold leading-none text-white md:text-3xl">{t("tripTitle")}</h1>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.26em] text-slate-500">{t("tripDateRange")}</p>
          </div>
          <div className="hidden h-8 w-px bg-white/10 sm:block" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-white">{countdown.days}</span>
              <span className="text-[10px] uppercase text-slate-500">{t("days")}</span>
            </div>
            <span className="text-slate-700">:</span>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-white">{String(countdown.hours).padStart(2, "0")}</span>
              <span className="text-[10px] uppercase text-slate-500">{t("hrs")}</span>
            </div>
            <span className="text-slate-700">:</span>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-white">{String(countdown.minutes).padStart(2, "0")}</span>
              <span className="text-[10px] uppercase text-slate-500">{t("min")}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden items-center gap-2 text-sm text-slate-400 md:flex">
            <MapPin className="h-4 w-4 text-primary" />
            {t("tripDestination")}
          </div>
          <div className="flex items-center gap-4 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
            <CloudSun className="h-5 w-5 text-primary" />
            <div>
              <div className="text-sm font-bold leading-none text-white">{formatTemperature(weather?.temperatureC ?? null)}</div>
              <div className={cn("mt-1 text-[10px] text-slate-500", "max-w-[160px] truncate")}>
                {weather?.weatherLabel || t("fetchingWeather")} · {weather?.locationLabel || t("lijiang")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
