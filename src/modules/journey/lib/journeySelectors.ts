import i18n from "@/i18n";
import type {
  JourneyFilter,
  JourneyItemStatus,
  JourneyItemViewModel,
  JourneyPayload,
  JourneyScope,
} from "@/modules/journey/types/journey.types";
import {
  formatJourneyDateTime,
  getLocalizedLocationName,
  getLocalizedTimeBlockLabel,
} from "@/modules/journey/lib/journeyLocale";

function isFiniteCoordinate(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function toDateKey(value: string) {
  return value.slice(0, 10);
}

export function resolveJourneyItemStatus(startsAt: string | null, endsAt: string | null, now = new Date()): JourneyItemStatus {
  if (!startsAt) {
    return null;
  }

  const start = new Date(startsAt).getTime();
  const end = endsAt ? new Date(endsAt).getTime() : start;
  const current = now.getTime();

  if (current < start) {
    return "upcoming";
  }

  if (current > end) {
    return "completed";
  }

  return "active";
}

export function getItemRoutePoints(item: JourneyItemViewModel): [number, number][] {
  const points: [number, number][] = [];

  if (item.fromLocation && isFiniteCoordinate(item.fromLocation.latitude) && isFiniteCoordinate(item.fromLocation.longitude)) {
    points.push([item.fromLocation.latitude, item.fromLocation.longitude]);
  }

  if (item.toLocation && isFiniteCoordinate(item.toLocation.latitude) && isFiniteCoordinate(item.toLocation.longitude)) {
    points.push([item.toLocation.latitude, item.toLocation.longitude]);
  }

  if (
    points.length === 0 &&
    item.primaryLocation &&
    isFiniteCoordinate(item.primaryLocation.latitude) &&
    isFiniteCoordinate(item.primaryLocation.longitude)
  ) {
    points.push([item.primaryLocation.latitude, item.primaryLocation.longitude]);
  }

  return points;
}

export function getItemHeadlineRoute(item: JourneyItemViewModel) {
  const fromLabel = item.fromLocation?.short_label || item.fromLocation?.airport_code || getLocalizedLocationName(item.fromLocation);
  const toLabel = item.toLocation?.short_label || item.toLocation?.airport_code || getLocalizedLocationName(item.toLocation);

  if (fromLabel && toLabel) {
    return `${fromLabel} → ${toLabel}`;
  }

  return getLocalizedLocationName(item.primaryLocation) || item.subtitle || i18n.t("schedule:journey.routeStopFallback");
}

export function getItemTimeLabel(item: JourneyItemViewModel) {
  if (item.startsAt) {
    return formatJourneyDateTime(item.startsAt);
  }

  const timeRange = typeof item.metadata.time_range === "string" ? item.metadata.time_range : null;
  if (timeRange) {
    return timeRange;
  }

  const timeBlock = typeof item.metadata.time_block === "string" ? item.metadata.time_block : null;
  return getLocalizedTimeBlockLabel(timeBlock) || i18n.t("schedule:noTime");
}

export function resolveSummary(payload: Pick<JourneyPayload, "items">) {
  const tripDays = new Set(payload.items.map((item) => item.tripDay).filter((value): value is number => typeof value === "number")).size;
  const first = payload.items[0];
  const last = payload.items[payload.items.length - 1];
  const firstLabel =
    first?.fromLocation?.short_label ||
    first?.fromLocation?.airport_code ||
    first?.primaryLocation?.short_label ||
    getLocalizedLocationName(first?.primaryLocation);
  const lastLabel =
    last?.toLocation?.short_label ||
    last?.toLocation?.airport_code ||
    last?.primaryLocation?.short_label ||
    getLocalizedLocationName(last?.primaryLocation);
  const routeSummary = firstLabel && lastLabel ? `${firstLabel} → ${lastLabel}` : i18n.t("schedule:journey.routeSummaryFallback");
  const totalLegs = payload.items.filter((item) => item.type === "flight" || item.type === "transfer" || getItemRoutePoints(item).length > 1).length;

  return {
    tripDays,
    totalLegs,
    routeSummary,
  };
}

export function matchesJourneyFilter(item: JourneyItemViewModel, filter: JourneyFilter) {
  if (filter === "all") {
    return true;
  }

  return item.type === filter;
}

export function resolveTodayJourneyDay(items: JourneyItemViewModel[], now = new Date()) {
  const datedItems = items
    .filter((item) => item.startsAt)
    .map((item) => ({
      dateKey: toDateKey(item.startsAt as string),
      tripDay: item.tripDay,
      timestamp: new Date(item.startsAt as string).getTime(),
    }))
    .sort((left, right) => left.timestamp - right.timestamp);

  const todayKey = toDateKey(now.toISOString());
  const exactDate = datedItems.find((item) => item.dateKey === todayKey);
  if (exactDate?.tripDay != null) {
    return exactDate.tripDay;
  }

  const firstTripDay = items
    .map((item) => item.tripDay)
    .filter((value): value is number => typeof value === "number")
    .sort((left, right) => left - right)[0];

  return firstTripDay ?? null;
}

export function filterJourneyItems(items: JourneyItemViewModel[], filter: JourneyFilter, scope: JourneyScope, now = new Date()) {
  const filtered = items.filter((item) => matchesJourneyFilter(item, filter));

  if (scope === "full-trip") {
    return filtered;
  }

  const activeTripDay = resolveTodayJourneyDay(filtered.length > 0 ? filtered : items, now);
  if (activeTripDay == null) {
    return filtered;
  }

  return filtered.filter((item) => item.tripDay === activeTripDay);
}
