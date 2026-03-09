import type { JourneyItemViewModel, JourneyLocation } from "@/modules/journey/types/journey.types";

export type JourneyMapPoint = [number, number];
export type JourneyMapRouteKind = "flight" | "transfer" | "travel" | null;
export type JourneyMapAreaTone = "activity" | "stay" | "note" | null;
export type JourneyMapMarkerState = "selected" | "route-endpoint" | "normal" | "dimmed";

export interface JourneyMapPresentation {
  routeKind: JourneyMapRouteKind;
  areaTone: JourneyMapAreaTone;
  hasTravelPath: boolean;
  hasPlacePin: boolean;
  hasAreaOverlay: boolean;
  routeCurvature: number | null;
  areaRadius: number | null;
}

export interface JourneyMapAreaOverlay {
  center: JourneyMapPoint;
  item: JourneyItemViewModel;
  location: JourneyLocation;
  radius: number;
  tone: Exclude<JourneyMapAreaTone, null>;
}

export interface JourneyMapMarkerEntry {
  id: string;
  items: JourneyItemViewModel[];
  location: JourneyLocation;
  preferredItem: JourneyItemViewModel;
}

function hasFiniteCoordinate(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isLocationCentricNote(item: JourneyItemViewModel) {
  return (
    item.metadata.location_centric === true ||
    item.metadata.map_mode === "area" ||
    item.metadata.map_presentation === "area" ||
    item.metadata.location_style === "area"
  );
}

export function getLocationPoint(location: JourneyLocation | null | undefined): JourneyMapPoint | null {
  if (!location || !hasFiniteCoordinate(location.latitude) || !hasFiniteCoordinate(location.longitude)) {
    return null;
  }

  return [location.latitude, location.longitude];
}

export function resolveMapPresentation(item: JourneyItemViewModel): JourneyMapPresentation {
  const fromPoint = getLocationPoint(item.fromLocation);
  const toPoint = getLocationPoint(item.toLocation);
  const hasTravelPath = Boolean(fromPoint && toPoint);
  const hasPlacePin = Boolean(fromPoint || toPoint || getLocationPoint(item.primaryLocation));

  let routeKind: JourneyMapRouteKind = null;
  let routeCurvature: number | null = null;

  if (hasTravelPath) {
    if (item.type === "flight") {
      routeKind = "flight";
      routeCurvature = 0.18;
    } else if (item.type === "transfer") {
      routeKind = "transfer";
      routeCurvature = 0.11;
    } else {
      routeKind = "travel";
      routeCurvature = 0.08;
    }
  }

  let areaTone: JourneyMapAreaTone = null;
  let areaRadius: number | null = null;

  if (getLocationPoint(item.primaryLocation)) {
    if (item.type === "stay") {
      areaTone = "stay";
      areaRadius = 780;
    } else if (item.type === "activity") {
      areaTone = "activity";
      areaRadius = 1200;
    } else if (item.type === "note" && isLocationCentricNote(item)) {
      areaTone = "note";
      areaRadius = 900;
    }
  }

  return {
    routeKind,
    areaTone,
    hasTravelPath,
    hasPlacePin,
    hasAreaOverlay: Boolean(areaTone && areaRadius),
    routeCurvature,
    areaRadius,
  };
}

export function getTravelPoints(item: JourneyItemViewModel): JourneyMapPoint[] {
  const presentation = resolveMapPresentation(item);
  if (!presentation.hasTravelPath) {
    return [];
  }

  const fromPoint = getLocationPoint(item.fromLocation);
  const toPoint = getLocationPoint(item.toLocation);

  return fromPoint && toPoint ? [fromPoint, toPoint] : [];
}

export function getItemFocusPoints(item: JourneyItemViewModel | null | undefined): JourneyMapPoint[] {
  if (!item) {
    return [];
  }

  const travelPoints = getTravelPoints(item);
  if (travelPoints.length > 0) {
    return travelPoints;
  }

  const primaryPoint = getLocationPoint(item.primaryLocation) || getLocationPoint(item.toLocation) || getLocationPoint(item.fromLocation);
  return primaryPoint ? [primaryPoint] : [];
}

export function getCurvedPath(
  from: JourneyMapPoint,
  to: JourneyMapPoint,
  curvature = 0.14,
  steps = 32,
): JourneyMapPoint[] {
  if (from[0] === to[0] && from[1] === to[1]) {
    return [from, to];
  }

  const points: JourneyMapPoint[] = [];
  const midLat = (from[0] + to[0]) / 2;
  const midLng = (from[1] + to[1]) / 2;
  const dx = to[1] - from[1];
  const dy = to[0] - from[0];
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const offset = len * curvature;
  const controlLat = midLat + (dx / len) * offset;
  const controlLng = midLng - (dy / len) * offset;

  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const lat = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * controlLat + t * t * to[0];
    const lng = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * controlLng + t * t * to[1];
    points.push([lat, lng]);
  }

  return points;
}

function getLocationPriority(item: JourneyItemViewModel) {
  switch (item.type) {
    case "flight":
      return 0;
    case "transfer":
      return 1;
    case "stay":
      return 2;
    case "activity":
      return 3;
    case "note":
      return 4;
    default:
      return 5;
  }
}

function resolveMarkerPreferredItem(items: JourneyItemViewModel[], selectedItem: JourneyItemViewModel | null) {
  if (selectedItem) {
    const selectedMatch = items.find((item) => item.id === selectedItem.id);
    if (selectedMatch) {
      return selectedMatch;
    }
  }

  return [...items].sort((left, right) => {
    const priorityDelta = getLocationPriority(left) - getLocationPriority(right);
    if (priorityDelta !== 0) {
      return priorityDelta;
    }

    return (left.startsAt || "").localeCompare(right.startsAt || "");
  })[0];
}

export function buildPlaceMarkers(items: JourneyItemViewModel[], selectedItem: JourneyItemViewModel | null): JourneyMapMarkerEntry[] {
  const markerMap = new Map<string, { location: JourneyLocation; items: JourneyItemViewModel[] }>();
  const seen = new Set<string>();

  for (const item of items) {
    const presentation = resolveMapPresentation(item);
    if (!presentation.hasPlacePin) {
      continue;
    }

    for (const location of [item.fromLocation, item.toLocation, item.primaryLocation]) {
      const point = getLocationPoint(location);
      if (!location || !point) {
        continue;
      }

      const compositeKey = `${item.id}:${location.id}`;
      if (seen.has(compositeKey)) {
        continue;
      }
      seen.add(compositeKey);

      const current = markerMap.get(location.id);
      if (current) {
        current.items.push(item);
        continue;
      }

      markerMap.set(location.id, {
        location,
        items: [item],
      });
    }
  }

  return Array.from(markerMap.entries()).map(([id, entry]) => ({
    id,
    items: entry.items,
    location: entry.location,
    preferredItem: resolveMarkerPreferredItem(entry.items, selectedItem),
  }));
}

export function buildAreaOverlays(items: JourneyItemViewModel[]): JourneyMapAreaOverlay[] {
  return items
    .map((item) => {
      const presentation = resolveMapPresentation(item);
      const center = getLocationPoint(item.primaryLocation);

      if (!presentation.hasAreaOverlay || !presentation.areaTone || !presentation.areaRadius || !center || !item.primaryLocation) {
        return null;
      }

      return {
        center,
        item,
        location: item.primaryLocation,
        radius: presentation.areaRadius,
        tone: presentation.areaTone,
      };
    })
    .filter((value): value is JourneyMapAreaOverlay => Boolean(value));
}

export function resolveMarkerState(marker: JourneyMapMarkerEntry, selectedItem: JourneyItemViewModel | null): JourneyMapMarkerState {
  if (!selectedItem) {
    return "normal";
  }

  const selectedTravelLocationIds = new Set(
    [selectedItem.fromLocation?.id, selectedItem.toLocation?.id].filter((value): value is string => Boolean(value)),
  );

  if (selectedTravelLocationIds.has(marker.location.id) && getTravelPoints(selectedItem).length > 0) {
    return "route-endpoint";
  }

  if (selectedItem.primaryLocation?.id === marker.location.id) {
    return "selected";
  }

  return "dimmed";
}
