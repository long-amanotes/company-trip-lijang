import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BedDouble,
  BookOpenText,
  CloudSun,
  FileStack,
  MessageCircleQuestion,
  Plane,
  Route,
  Sparkles
} from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { trackHomeViewed } from "@/analytics/analytics-service";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getProfilePath } from "@/lib/profile-paths";
import { cn } from "@/lib/utils";
import { HomeFeed } from "@/modules/home/components/HomeFeed";
import { PinnedAnnouncements } from "@/modules/home/components/PinnedAnnouncements";
import {
  DEFAULT_TRIP_WEATHER_STOP,
  TRIP_DATE_RANGE_LABEL,
  TRIP_DESTINATION,
  TRIP_TITLE
} from "@/modules/home/lib/trip-config";
import { useHomeFeed } from "@/modules/home/hooks/useHomeFeed";
import { useViewerTripSummary } from "@/modules/home/hooks/useViewerTripSummary";
import { HANDBOOK_RESOURCE_LINKS } from "@/modules/info/lib/handbook";
import { useHandbookContent } from "@/modules/info/hooks/useHandbookContent";
import { getItemHeadlineRoute, getItemTimeLabel } from "@/modules/journey/lib/journeySelectors";
import type { JourneyItemViewModel, JourneyPayload } from "@/modules/journey/types/journey.types";
import { useJourneyData } from "@/modules/journey/hooks/useJourneyData";
import type { ProfileFlight } from "@/modules/profile/types/profile.types";
import { getWeatherPath } from "@/modules/weather/lib/weather-paths";
import { useWeatherSnapshot } from "@/modules/weather/hooks/useWeatherSnapshot";
import { formatTemperature } from "@/modules/weather/lib/weatherMapper";

function resolveNextJourneyItem(payload: JourneyPayload | null | undefined) {
  const items = payload?.items.filter((item) => item.isVisible) ?? [];
  return items.find((item) => item.status === "active" || item.status === "upcoming") ?? items[0] ?? null;
}

function resolveJourneyDays(payload: JourneyPayload | null | undefined) {
  const days = Array.from(
    new Set(
      (payload?.items ?? [])
        .map((item) => item.tripDay)
        .filter((value): value is number => typeof value === "number")
    )
  );

  return days.slice(0, 3);
}

function formatFlightRoute(flight: ProfileFlight | null) {
  if (!flight) {
    return null;
  }

  if (flight.origin_airport && flight.destination_airport) {
    return `${flight.origin_airport} → ${flight.destination_airport}`;
  }

  return flight.code;
}

function formatFlightSchedule(flight: ProfileFlight | null) {
  if (!flight?.departure_time) {
    return null;
  }

  return formatDate(flight.departure_time, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatSyncLabel(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return formatDate(value, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function HubSurface({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "border border-border/60 bg-white/80 shadow-[0_24px_60px_rgba(148,163,184,0.18)] backdrop-blur-sm",
        className
      )}
    >
      <CardContent className="p-5 sm:p-6">{children}</CardContent>
    </Card>
  );
}

function CommunityStat({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.2rem] border border-white/60 bg-white/72 px-4 py-3 shadow-[0_12px_30px_rgba(148,163,184,0.12)]">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold tracking-tight text-slate-900">{value}</p>
    </div>
  );
}

function QuickAccessHeader({
  icon: Icon,
  title,
  subtitle
}: {
  icon: typeof CloudSun;
  subtitle: string;
  title: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[1rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(237,242,247,0.88))] text-slate-700 shadow-[0_10px_24px_rgba(148,163,184,0.16)]">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-tight text-slate-900">{title}</p>
        <p className="mt-1 text-sm leading-6 text-slate-600">{subtitle}</p>
      </div>
    </div>
  );
}

function JourneyPreviewRow({
  item
}: {
  item: JourneyItemViewModel;
}) {
  return (
    <div className="rounded-[1rem] border border-slate-200/80 bg-white/75 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{getItemTimeLabel(item)}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{item.title}</p>
      <p className="mt-1 text-sm text-slate-600">{getItemHeadlineRoute(item)}</p>
    </div>
  );
}

export function HomePage() {
  const { t } = useTranslation("dashboard");
  const { feedQuery, pinnedQuery } = useHomeFeed();
  const selectedWeatherStop = DEFAULT_TRIP_WEATHER_STOP;
  const weatherQuery = useWeatherSnapshot(selectedWeatherStop);
  const viewerTripQuery = useViewerTripSummary();
  const journeyQuery = useJourneyData("published");
  const handbookQuery = useHandbookContent();

  useEffect(() => {
    void trackHomeViewed();
  }, []);

  const nextJourneyItem = resolveNextJourneyItem(journeyQuery.data);
  const tripDays = resolveJourneyDays(journeyQuery.data);
  const handbookResources = handbookQuery.data?.resources ?? HANDBOOK_RESOURCE_LINKS;
  const handbookSlideUrl = handbookQuery.data?.slideUrl ?? HANDBOOK_RESOURCE_LINKS.slidesUrl;

  return (
    <PageContainer className="space-y-8 pb-16">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2rem] border border-white/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(246,250,255,0.94)_50%,rgba(255,247,237,0.96))] p-6 shadow-[0_30px_80px_rgba(148,163,184,0.18)] sm:p-8"
      >
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {t("community.badge")}
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-500">{TRIP_TITLE}</p>
              <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl xl:text-[3.2rem] xl:leading-[1.05]">
                {t("community.title")}
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">{t("community.description")}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-full border border-slate-200 bg-white/75 px-4 py-2 text-sm font-medium text-slate-700">
                {TRIP_DATE_RANGE_LABEL}
              </div>
              <div className="rounded-full border border-slate-200 bg-white/75 px-4 py-2 text-sm font-medium text-slate-700">
                {TRIP_DESTINATION}
              </div>
              <div className="rounded-full border border-slate-200 bg-white/75 px-4 py-2 text-sm font-medium text-slate-700">
                {t("community.mobileFirst")}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/journey">
                  {t("community.primaryCta")}
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/info">{t("community.secondaryCta")}</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <CommunityStat
              label={t("community.stats.weather")}
              value={
                weatherQuery.data
                  ? `${formatTemperature(weatherQuery.data.temperatureC)} · ${weatherQuery.data.weatherLabel}`
                  : t("community.stats.weatherPending")
              }
            />
            <CommunityStat
              label={t("community.stats.journey")}
              value={
                nextJourneyItem
                  ? nextJourneyItem.title
                  : t("community.stats.journeyPending")
              }
            />
            <CommunityStat
              label={t("community.stats.handbook")}
              value={t("community.stats.handbookReady", { count: handbookQuery.data?.blocks.length ?? 0 })}
            />
          </div>
        </div>
      </motion.section>

      <motion.section
        className="grid gap-4 lg:grid-cols-12"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
      >
        <HubSurface className="lg:col-span-4">
          <QuickAccessHeader
            icon={CloudSun}
            title={t("community.weather.title")}
            subtitle={t("community.weather.description")}
          />
          <div className="mt-5 space-y-3">
            <div className="rounded-[1.1rem] border border-slate-200/80 bg-white/80 p-4">
              <p className="text-2xl font-semibold tracking-tight text-slate-950">
                {formatTemperature(weatherQuery.data?.temperatureC ?? null)}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {weatherQuery.data?.weatherLabel ?? t("community.weather.loading")}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {weatherQuery.data?.locationLabel ?? selectedWeatherStop.locationLabel}
              </p>
            </div>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to={getWeatherPath(selectedWeatherStop.id)}>
                {t("community.weather.cta")}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </HubSurface>

        <HubSurface className="lg:col-span-4">
          <QuickAccessHeader
            icon={Plane}
            title={t("community.flight.title")}
            subtitle={t("community.flight.description")}
          />
          <div className="mt-5 grid gap-3">
            <div className="rounded-[1rem] border border-slate-200/80 bg-white/80 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.flight.outbound")}</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {formatFlightRoute(viewerTripQuery.data?.outboundFlight ?? null) ?? t("community.flight.empty")}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {formatFlightSchedule(viewerTripQuery.data?.outboundFlight ?? null) ?? t("community.flight.pending")}
              </p>
            </div>
            <div className="rounded-[1rem] border border-slate-200/80 bg-white/80 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.flight.return")}</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {formatFlightRoute(viewerTripQuery.data?.returnFlight ?? null) ?? t("community.flight.empty")}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {formatFlightSchedule(viewerTripQuery.data?.returnFlight ?? null) ?? t("community.flight.pending")}
              </p>
            </div>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to={getProfilePath(viewerTripQuery.data?.profileId)}>
                {t("community.flight.cta")}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </HubSurface>

        <HubSurface className="lg:col-span-4">
          <QuickAccessHeader
            icon={BedDouble}
            title={t("community.logistics.title")}
            subtitle={t("community.logistics.description")}
          />
          <div className="mt-5 grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[1rem] border border-slate-200/80 bg-white/80 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.logistics.room")}</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                  {viewerTripQuery.data?.hotelRoomNumber ?? "—"}
                </p>
              </div>
              <div className="rounded-[1rem] border border-slate-200/80 bg-white/80 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.logistics.bus")}</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                  {viewerTripQuery.data?.busNumber ?? "—"}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600">
              {formatSyncLabel(viewerTripQuery.data?.updatedAt)
                ? t("community.logistics.syncedAt", { value: formatSyncLabel(viewerTripQuery.data?.updatedAt) })
                : t("community.logistics.pending")}
            </p>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link to={getProfilePath(viewerTripQuery.data?.profileId)}>
                {t("community.logistics.cta")}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </HubSurface>

        <HubSurface className="lg:col-span-7">
          <QuickAccessHeader
            icon={Route}
            title={t("community.journey.title")}
            subtitle={t("community.journey.description")}
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="space-y-3">
              <div className="rounded-[1.1rem] border border-slate-200/80 bg-white/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.journey.nextUp")}</p>
                {nextJourneyItem ? (
                  <>
                    <p className="mt-2 text-lg font-semibold tracking-tight text-slate-950">{nextJourneyItem.title}</p>
                    <p className="mt-2 text-sm text-slate-600">{getItemTimeLabel(nextJourneyItem)}</p>
                    <p className="mt-1 text-sm text-slate-500">{getItemHeadlineRoute(nextJourneyItem)}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm leading-6 text-slate-600">{t("community.journey.empty")}</p>
                )}
              </div>
              {journeyQuery.data?.items
                .filter((item) => item.isVisible)
                .slice(0, 3)
                .map((item) => <JourneyPreviewRow key={item.id} item={item} />)}
            </div>
            <div className="space-y-3">
              <div className="rounded-[1.1rem] border border-slate-200/80 bg-white/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.journey.tripDays")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tripDays.length > 0 ? (
                    tripDays.map((day) => (
                      <span
                        key={day}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700"
                      >
                        {t("community.journey.dayChip", { day })}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full border border-dashed border-slate-200 px-3 py-1.5 text-sm text-slate-500">
                      {t("community.journey.pending")}
                    </span>
                  )}
                </div>
              </div>
              <div className="rounded-[1.1rem] border border-slate-200/80 bg-white/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.journey.routeSummary")}</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {journeyQuery.data?.summary.routeSummary ?? t("community.journey.routeFallback")}
                </p>
                <p className="mt-3 text-sm text-slate-600">
                  {t("community.journey.daysAndLegs", {
                    days: journeyQuery.data?.summary.tripDays ?? 0,
                    legs: journeyQuery.data?.summary.totalLegs ?? 0
                  })}
                </p>
              </div>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/journey">
                  {t("community.journey.cta")}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </HubSurface>

        <HubSurface className="lg:col-span-5">
          <QuickAccessHeader
            icon={BookOpenText}
            title={t("community.handbook.title")}
            subtitle={t("community.handbook.description")}
          />
          <div className="mt-5 space-y-3">
            <div className="rounded-[1.1rem] border border-slate-200/80 bg-white/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("community.handbook.sections")}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                {handbookQuery.data?.blocks.length ?? 0}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {handbookQuery.data?.blocks.length
                  ? t("community.handbook.ready")
                  : t("community.handbook.empty")}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/info">
                  {t("community.handbook.cta")}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
              <a href={handbookSlideUrl} target="_blank" rel="noreferrer">
                  {t("community.handbook.slideCta")}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </HubSurface>

        <HubSurface className="lg:col-span-6">
          <QuickAccessHeader
            icon={FileStack}
            title={t("community.resources.title")}
            subtitle={t("community.resources.description")}
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Button asChild variant="outline" className="h-auto min-h-16 justify-between px-4 py-4">
              <a href={handbookResources.tripInfoUrl} target="_blank" rel="noreferrer">
                {t("community.resources.tripInfo")}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="outline" className="h-auto min-h-16 justify-between px-4 py-4">
              <a href={handbookResources.teamMapUrl} target="_blank" rel="noreferrer">
                {t("community.resources.map")}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="outline" className="h-auto min-h-16 justify-between px-4 py-4">
              <a href={handbookResources.referenceUrl} target="_blank" rel="noreferrer">
                {t("community.resources.reference")}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </HubSurface>

        <HubSurface className="lg:col-span-6">
          <QuickAccessHeader
            icon={MessageCircleQuestion}
            title={t("community.support.title")}
            subtitle={t("community.support.description")}
          />
          <div className="mt-5 space-y-3">
            <div className="rounded-[1.1rem] border border-slate-200/80 bg-white/80 p-4 text-sm leading-6 text-slate-600">
              {t("community.support.body")}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/qna">
                  {t("community.support.qnaCta")}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-between">
                <Link to="/info">
                  {t("community.support.guideCta")}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </HubSurface>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="space-y-4"
      >
        <div className="flex flex-col gap-1">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">{t("community.pinned.label")}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{t("community.pinned.title")}</h2>
          <p className="text-sm leading-6 text-slate-600">{t("community.pinned.description")}</p>
        </div>
        <PinnedAnnouncements posts={pinnedQuery.data ?? []} loading={pinnedQuery.isLoading} />
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="space-y-4"
      >
        <div className="flex flex-col gap-1">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-slate-500">{t("community.feed.label")}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{t("community.feed.title")}</h2>
          <p className="text-sm leading-6 text-slate-600">{t("community.feed.description")}</p>
        </div>
        <HomeFeed
          posts={feedQuery.data ?? []}
          loading={feedQuery.isLoading}
          error={feedQuery.error instanceof Error ? feedQuery.error.message : null}
        />
      </motion.section>
    </PageContainer>
  );
}
