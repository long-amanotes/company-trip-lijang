import { motion } from "framer-motion";
import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

import { PageContainer } from "@/components/layout/page-container";
import { DEFAULT_TRIP_WEATHER_STOP, TRIP_WEATHER_STOPS } from "@/modules/home/lib/trip-config";
import { WeatherExperience } from "@/modules/weather/components/WeatherExperience";
import { useWeatherSnapshot } from "@/modules/weather/hooks/useWeatherSnapshot";

export function WeatherPage() {
  const { t } = useTranslation("weather");
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedStop = useMemo(() => {
    const stopId = searchParams.get("stop");
    return TRIP_WEATHER_STOPS.find((stop) => stop.id === stopId) ?? DEFAULT_TRIP_WEATHER_STOP;
  }, [searchParams]);
  const weatherQuery = useWeatherSnapshot(selectedStop);

  return (
    <PageContainer className="space-y-6 pb-16 sm:space-y-8">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <div className="max-w-3xl space-y-2 sm:space-y-3">
          <p className="typography-label text-muted-foreground">{t("page.sectionLabel")}</p>
          <h1 className="typography-page-title text-foreground">{t("title")}</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{t("page.sectionDescription")}</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }}>
        <WeatherExperience
          error={weatherQuery.error instanceof Error ? weatherQuery.error.message : null}
          loading={weatherQuery.isLoading}
          onRetry={() => {
            void weatherQuery.refetch();
          }}
          onSelectStop={(stopId) => {
            const nextParams = new URLSearchParams(searchParams);

            if (stopId === DEFAULT_TRIP_WEATHER_STOP.id) {
              nextParams.delete("stop");
            } else {
              nextParams.set("stop", stopId);
            }

            setSearchParams(nextParams, { replace: true });
          }}
          selectedStopId={selectedStop.id}
          stops={TRIP_WEATHER_STOPS}
          weather={weatherQuery.data}
        />
      </motion.div>
    </PageContainer>
  );
}
