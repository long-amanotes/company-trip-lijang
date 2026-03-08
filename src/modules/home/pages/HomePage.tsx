import { motion } from "framer-motion";

import { PageContainer } from "@/components/layout/page-container";
import { HomeFeed } from "@/modules/home/components/HomeFeed";
import { HomeHero } from "@/modules/home/components/HomeHero";
import { PinnedAnnouncements } from "@/modules/home/components/PinnedAnnouncements";
import { WeatherWidget } from "@/modules/home/components/WeatherWidget";
import { useHomeFeed } from "@/modules/home/hooks/useHomeFeed";
import { useWeatherSnapshot } from "@/modules/weather/hooks/useWeatherSnapshot";

export function HomePage() {
  const { feedQuery, pinnedQuery } = useHomeFeed();
  const weatherQuery = useWeatherSnapshot();

  return (
    <PageContainer className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <HomeHero weather={weatherQuery.data} />
      </motion.div>

      <div className="lg:hidden">
        <PinnedAnnouncements posts={pinnedQuery.data ?? []} loading={pinnedQuery.isLoading} mobile />
      </div>

      <div className="lg:hidden">
        <WeatherWidget weather={weatherQuery.data} compact />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }}>
          <HomeFeed
            posts={feedQuery.data ?? []}
            loading={feedQuery.isLoading}
            error={feedQuery.error instanceof Error ? feedQuery.error.message : null}
          />
        </motion.div>

        <motion.aside
          className="hidden space-y-4 lg:sticky lg:top-[6.5rem] lg:block"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <PinnedAnnouncements posts={pinnedQuery.data ?? []} loading={pinnedQuery.isLoading} />
          <WeatherWidget weather={weatherQuery.data} />
        </motion.aside>
      </div>
    </PageContainer>
  );
}
