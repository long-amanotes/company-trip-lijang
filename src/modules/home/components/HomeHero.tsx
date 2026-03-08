import { CloudSun, MapPin, Timer } from "lucide-react";
import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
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
    <Card className="glass-card border-0 overflow-hidden">
      <CardContent className="grid gap-4 p-5 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:items-center">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Trip Hub</p>
          <h1 className="text-3xl font-semibold text-slate-950 md:text-4xl">{TRIP_TITLE}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {TRIP_DESTINATION}
            </span>
            <span>{TRIP_DATE_RANGE_LABEL}</span>
          </div>
        </div>

        <div className="rounded-[1.2rem] border border-white/70 bg-white/75 px-4 py-4">
          <p className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            <Timer className="h-3.5 w-3.5" />
            Countdown
          </p>
          {countdown.hasStarted ? (
            <>
              <p className="mt-2 text-2xl font-semibold text-slate-950">Trip is live</p>
              <p className="mt-1 text-sm text-slate-600">Welcome to Lijiang.</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{countdown.days} days</p>
              <p className="mt-1 text-sm text-slate-600">{countdown.hours} hours until departure.</p>
            </>
          )}
        </div>

        <div className="rounded-[1.2rem] border border-white/70 bg-white/75 px-4 py-4">
          <p className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            <CloudSun className="h-3.5 w-3.5" />
            Snapshot
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-950">{formatTemperature(weather?.temperatureC ?? null)}</p>
          <p className="mt-1 text-sm text-slate-600">{weather?.weatherLabel || "Fetching weather..."}</p>
        </div>
      </CardContent>
    </Card>
  );
}
