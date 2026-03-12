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
            <h1 className="font-display text-2xl font-bold leading-none text-foreground md:text-3xl">{t("tripTitle")}</h1>
            <p className="mt-2 typography-label font-bold uppercase tracking-[0.26em] text-muted-foreground">{t("tripDateRange")}</p>
          </div>
          <div className="hidden h-8 w-px bg-accent/80 sm:block" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-foreground">{countdown.days}</span>
              <span className="typography-label uppercase text-muted-foreground">{t("days")}</span>
            </div>
            <span className="text-foreground">:</span>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-foreground">{String(countdown.hours).padStart(2, "0")}</span>
              <span className="typography-label uppercase text-muted-foreground">{t("hrs")}</span>
            </div>
            <span className="text-foreground">:</span>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold leading-none text-foreground">{String(countdown.minutes).padStart(2, "0")}</span>
              <span className="typography-label uppercase text-muted-foreground">{t("min")}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden items-center gap-2 text-sm text-muted-foreground md:flex">
            <MapPin className="h-4 w-4 text-primary" />
            {t("tripDestination")}
          </div>
          <div className="flex items-center gap-4 rounded-full border border-border bg-card/80 px-4 py-2">
            <CloudSun className="h-5 w-5 text-primary" />
            <div>
              <div className="text-sm font-bold leading-none text-foreground">{formatTemperature(weather?.temperatureC ?? null)}</div>
              <div className={cn("mt-1 typography-label text-muted-foreground", "max-w-[160px] truncate")}>
                {weather?.weatherLabel || t("fetchingWeather")} · {weather?.locationLabel || t("lijiang")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
