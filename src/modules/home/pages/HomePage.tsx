import { motion } from "framer-motion";
import { Coins, HeartPulse, Home, Languages } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { trackHomeViewed } from "@/analytics/analytics-service";
import { PageContainer } from "@/components/layout/page-container";
import { HomeFeed } from "@/modules/home/components/HomeFeed";
import { HomeHero } from "@/modules/home/components/HomeHero";
import { PinnedAnnouncements } from "@/modules/home/components/PinnedAnnouncements";
import { DEFAULT_TRIP_WEATHER_STOP, TRIP_WEATHER_STOPS } from "@/modules/home/lib/trip-config";
import { WeatherWidget } from "@/modules/home/components/WeatherWidget";
import { useHomeFeed } from "@/modules/home/hooks/useHomeFeed";
import { useWeatherSnapshot } from "@/modules/weather/hooks/useWeatherSnapshot";

export function HomePage() {
  const { t } = useTranslation("dashboard");
  const { feedQuery, pinnedQuery } = useHomeFeed();
  const [selectedWeatherStopId, setSelectedWeatherStopId] = useState(DEFAULT_TRIP_WEATHER_STOP.id);
  const selectedWeatherStop =
    TRIP_WEATHER_STOPS.find((stop) => stop.id === selectedWeatherStopId) ?? DEFAULT_TRIP_WEATHER_STOP;
  const weatherQuery = useWeatherSnapshot(selectedWeatherStop);

  useEffect(() => {
    void trackHomeViewed();
  }, []);

  return (
    <PageContainer className="space-y-8 pb-16">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <HomeHero weather={weatherQuery.data} />
      </motion.div>

      <div className="lg:hidden">
        <PinnedAnnouncements posts={pinnedQuery.data ?? []} loading={pinnedQuery.isLoading} mobile />
      </div>

      <div className="lg:hidden">
        <WeatherWidget
          weather={weatherQuery.data}
          compact
          selectedStopId={selectedWeatherStopId}
          stops={TRIP_WEATHER_STOPS}
          onSelectStop={setSelectedWeatherStopId}
        />
      </div>

      <div className="space-y-6 xl:grid xl:grid-cols-[minmax(0,720px)_minmax(260px,300px)] xl:items-start xl:gap-6 xl:space-y-0 2xl:gap-8">
        <motion.div
          className="min-w-0 lg:mx-auto lg:w-full lg:max-w-[720px] xl:mx-0 xl:max-w-none"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
        >
          <HomeFeed
            posts={feedQuery.data ?? []}
            loading={feedQuery.isLoading}
            error={feedQuery.error instanceof Error ? feedQuery.error.message : null}
          />
        </motion.div>

        <motion.aside
          className="hidden gap-4 lg:grid lg:grid-cols-2 lg:items-start xl:sticky xl:top-[6.5rem] xl:block xl:space-y-4"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <PinnedAnnouncements posts={pinnedQuery.data ?? []} loading={pinnedQuery.isLoading} sidebar />
          <WeatherWidget
            weather={weatherQuery.data}
            selectedStopId={selectedWeatherStopId}
            stops={TRIP_WEATHER_STOPS}
            onSelectStop={setSelectedWeatherStopId}
          />
          <section className="rounded-2xl border border-primary/15 bg-primary/8 p-6">
            <h3 className="font-display text-2xl font-semibold text-foreground">{t("tripEssentials")}</h3>
            <ul className="mt-4 space-y-3 text-sm text-foreground/85">
              <li className="flex items-center gap-3">
                <Coins className="h-4 w-4 text-primary" />
                {t("rmbExchange")}
              </li>
              <li className="flex items-center gap-3">
                <Languages className="h-4 w-4 text-primary" />
                {t("translatorApp")}
              </li>
              <li className="flex items-center gap-3">
                <HeartPulse className="h-4 w-4 text-primary" />
                {t("altitudeSickness")}
              </li>
            </ul>
          </section>
        </motion.aside>
      </div>

      <footer className="border-t border-border/60 pt-10 text-center">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4">
          <div className="inline-flex rounded-lg bg-primary/18 p-2 text-primary">
            <Home className="h-5 w-5" />
          </div>
          <p className="typography-metadata font-bold uppercase tracking-[0.22em] text-muted-foreground">
            {t("footerCopyright")}
          </p>
        </div>
      </footer>
    </PageContainer>
  );
}
