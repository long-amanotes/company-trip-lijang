import { useEffect, useMemo, useRef, useState } from "react";
import {
  BedDouble,
  CalendarDays,
  Camera,
  CarFront,
  ChevronUp,
  Clock3,
  FileText,
  Images,
  MapPinned,
  Phone,
  Plane,
  Route,
  UserRound,
  X,
} from "lucide-react";
import { Circle, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, ZoomControl } from "react-leaflet";
import { divIcon, latLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { RichTextDocumentView } from "@/components/common/rich-text-document";
import { isRichTextDocument, type RichTextDocument } from "@/lib/rich-text";
import { cn } from "@/lib/utils";
import { DEFAULT_TRIP_WEATHER_STOP } from "@/modules/home/lib/trip-config";
import { useJourneyFallbackImages } from "@/modules/journey/hooks/useJourneyData";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { cancelIdleTask, scheduleIdleTask } from "@/shared/lib/idle";
import {
  buildAreaOverlays,
  buildPlaceMarkers,
  getCurvedPath,
  getItemFocusPoints,
  getTravelPoints,
  resolveMapPresentation,
  resolveMarkerState,
} from "@/modules/journey/lib/journeyMap";
import {
  formatJourneyDateTime,
  formatJourneyDuration,
  getJourneyScopeLabel,
  getJourneyStatusLabel,
  getJourneyTypeLabel,
  getJourneyVersionStatusLabel,
  getTransportModeLabel,
  getLocalizedLocationName,
} from "@/modules/journey/lib/journeyLocale";
import {
  filterJourneyItems,
  getItemHeadlineRoute,
  getItemRoutePoints,
  getItemTimeLabel,
  resolveSummary,
} from "@/modules/journey/lib/journeySelectors";
import type {
  JourneyFilter,
  JourneyItemType,
  JourneyItemViewModel,
  JourneyPayload,
  JourneyScope,
} from "@/modules/journey/types/journey.types";

type JourneyExperienceProps = {
  payload?: JourneyPayload | null;
  isLoading?: boolean;
  mode?: "standalone" | "embedded";
  showHiddenItems?: boolean;
  selectedItemId?: string | null;
  onSelectedItemChange?: (itemId: string | null) => void;
  onSelectedItemResolved?: (item: JourneyItemViewModel | null) => void;
  onFilterChange?: (filter: JourneyFilter) => void;
  onScopeChange?: (scope: JourneyScope) => void;
  onMapInteraction?: (item: JourneyItemViewModel) => void;
  onImageOpen?: (item: JourneyItemViewModel) => void;
  onSeatMapOpen?: (item: JourneyItemViewModel) => void;
  onHotlineClick?: (item: JourneyItemViewModel) => void;
};

type JourneyDetailRichTextField = "description" | "body" | "notes" | "adminNotes" | "checkInNote" | "checkOutNote";

const TYPE_ICONS: Record<JourneyItemType, typeof Plane> = {
  activity: Camera,
  flight: Plane,
  note: FileText,
  stay: BedDouble,
  transfer: CarFront,
};

function getTypeMeta(type: JourneyItemType) {
  return {
    label: getJourneyTypeLabel(type),
    icon: TYPE_ICONS[type],
  };
}

function formatDateTime(value: string | null | undefined) {
  return formatJourneyDateTime(value);
}

function formatDuration(value: number | null | undefined) {
  return formatJourneyDuration(value);
}

function getPrimaryDetailImage(item: JourneyItemViewModel, fallbackImages: string[]) {
  return item.imageUrls[0] || fallbackImages[0] || null;
}

function getJourneyDetailRichText(metadata: Record<string, unknown>, field: JourneyDetailRichTextField) {
  const raw = metadata.richText;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const value = (raw as Record<string, unknown>)[field];
  return isRichTextDocument(value) ? (value as RichTextDocument) : null;
}

function resolveJourneyDetailDocument(item: JourneyItemViewModel) {
  if (item.type === "note") {
    return getJourneyDetailRichText(item.metadata, "body") ?? getJourneyDetailRichText(item.metadata, "notes");
  }

  if (item.type === "stay") {
    return (
      getJourneyDetailRichText(item.metadata, "checkInNote") ??
      getJourneyDetailRichText(item.metadata, "checkOutNote") ??
      getJourneyDetailRichText(item.metadata, "notes")
    );
  }

  return getJourneyDetailRichText(item.metadata, "description") ?? getJourneyDetailRichText(item.metadata, "notes");
}

function resolveJourneyDetailCopy(item: JourneyItemViewModel) {
  if (item.type === "note") {
    return typeof item.metadata.body === "string" ? item.metadata.body : item.notes;
  }

  if (item.type === "stay") {
    return (
      (typeof item.metadata.check_in_note === "string" && item.metadata.check_in_note) ||
      (typeof item.metadata.check_out_note === "string" && item.metadata.check_out_note) ||
      item.notes
    );
  }

  return typeof item.metadata.description === "string" ? item.metadata.description : item.notes;
}

const JOURNEY_LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

function getRouteStyle(
  item: JourneyItemViewModel,
  isSelected: boolean,
  isDimmed: boolean,
) {
  const presentation = resolveMapPresentation(item);

  if (presentation.routeKind === "flight") {
    return {
      color: isSelected ? "#1d4ed8" : item.isHighlight ? "#2563eb" : "#5b708c",
      dashArray: isSelected ? undefined : "10 8",
      lineCap: "round" as const,
      lineJoin: "round" as const,
      opacity: isDimmed ? 0.14 : isSelected ? 0.94 : 0.72,
      weight: isSelected ? 4.2 : 2.6,
    };
  }

  if (presentation.routeKind === "transfer") {
    return {
      color: isSelected ? "#0f766e" : "#6b879f",
      dashArray: isSelected ? undefined : "7 6",
      lineCap: "round" as const,
      lineJoin: "round" as const,
      opacity: isDimmed ? 0.12 : isSelected ? 0.9 : 0.62,
      weight: isSelected ? 3.5 : 2.2,
    };
  }

  return {
    color: isSelected ? "#334155" : "#94a3b8",
    dashArray: isSelected ? undefined : "5 6",
    lineCap: "round" as const,
    lineJoin: "round" as const,
    opacity: isDimmed ? 0.1 : isSelected ? 0.78 : 0.46,
    weight: isSelected ? 2.8 : 1.8,
  };
}

function getAreaToneStyle(tone: "activity" | "stay" | "note") {
  if (tone === "stay") {
    return {
      color: "#d97706",
      fillColor: "#f59e0b",
    };
  }

  if (tone === "note") {
    return {
      color: "#64748b",
      fillColor: "#94a3b8",
    };
  }

  return {
    color: "#0f766e",
    fillColor: "#14b8a6",
  };
}

function createLocationPinIcon(state: "selected" | "route-endpoint" | "normal" | "dimmed") {
  return divIcon({
    className: "journey-map-icon",
    html: `<span class="journey-map-pin journey-map-pin--${state}"><span class="journey-map-pin__core"></span></span>`,
    iconSize: state === "selected" ? [28, 28] : state === "route-endpoint" ? [24, 24] : [18, 18],
    iconAnchor: state === "selected" ? [14, 14] : state === "route-endpoint" ? [12, 12] : [9, 9],
  });
}

function resolveViewportPadding(width: number, hasSelectedItem: boolean) {
  if (width >= 1536) {
    return hasSelectedItem
      ? {
          paddingTopLeft: [380, 112] as [number, number],
          paddingBottomRight: [440, 104] as [number, number],
          maxZoom: 12,
        }
      : {
          paddingTopLeft: [160, 88] as [number, number],
          paddingBottomRight: [160, 88] as [number, number],
          maxZoom: 10,
        };
  }

  if (width >= 1280) {
    return hasSelectedItem
      ? {
          paddingTopLeft: [320, 104] as [number, number],
          paddingBottomRight: [360, 96] as [number, number],
          maxZoom: 11,
        }
      : {
          paddingTopLeft: [120, 80] as [number, number],
          paddingBottomRight: [120, 80] as [number, number],
          maxZoom: 10,
        };
  }

  if (width >= 768) {
    return hasSelectedItem
      ? {
          paddingTopLeft: [64, 104] as [number, number],
          paddingBottomRight: [64, 240] as [number, number],
          maxZoom: 11,
        }
      : {
          paddingTopLeft: [48, 72] as [number, number],
          paddingBottomRight: [48, 180] as [number, number],
          maxZoom: 10,
        };
  }

  return hasSelectedItem
    ? {
        paddingTopLeft: [24, 96] as [number, number],
        paddingBottomRight: [24, 220] as [number, number],
        maxZoom: 11,
      }
    : {
        paddingTopLeft: [20, 64] as [number, number],
        paddingBottomRight: [20, 160] as [number, number],
        maxZoom: 10,
      };
}

function JourneyViewportController({ items, selectedItem }: { items: JourneyItemViewModel[]; selectedItem: JourneyItemViewModel | null }) {
  const map = useMap();

  useEffect(() => {
    const selectedPoints = getItemFocusPoints(selectedItem);
    const visiblePoints = items.flatMap((item) => getItemFocusPoints(item));
    const targetPoints = selectedPoints.length > 0 ? selectedPoints : visiblePoints;
    const viewport = resolveViewportPadding(map.getSize().x, Boolean(selectedItem));

    if (targetPoints.length === 0) {
      map.setView([DEFAULT_TRIP_WEATHER_STOP.latitude, DEFAULT_TRIP_WEATHER_STOP.longitude], 10);
      return;
    }

    if (targetPoints.length === 1) {
      const [paddingLeft, paddingTop] = viewport.paddingTopLeft;
      const [paddingRight, paddingBottom] = viewport.paddingBottomRight;
      const pixelOffsetX = (paddingRight - paddingLeft) / 2;
      const pixelOffsetY = (paddingBottom - paddingTop) / 2;
      const nextZoom = selectedItem ? viewport.maxZoom : 10;
      const projectedPoint = map.project(targetPoints[0], nextZoom).add([pixelOffsetX, pixelOffsetY]);
      const centeredTarget = map.unproject(projectedPoint, nextZoom);

      map.flyTo(centeredTarget, nextZoom, { duration: 0.5 });
      return;
    }

    map.fitBounds(latLngBounds(targetPoints), {
      paddingTopLeft: viewport.paddingTopLeft,
      paddingBottomRight: viewport.paddingBottomRight,
      maxZoom: viewport.maxZoom,
    });
  }, [items, map, selectedItem]);

  return null;
}

function JourneyMapCanvas({
  items,
  selectedItem,
  onSelect,
}: {
  items: JourneyItemViewModel[];
  selectedItem: JourneyItemViewModel | null;
  onSelect: (item: JourneyItemViewModel) => void;
}) {
  const { t } = useTranslation("schedule");
  const travelItems = useMemo(
    () => items.filter((item) => resolveMapPresentation(item).hasTravelPath),
    [items],
  );
  const areaOverlays = useMemo(() => buildAreaOverlays(items), [items]);
  const markers = useMemo(() => buildPlaceMarkers(items, selectedItem), [items, selectedItem]);

  return (
    <div className="journey-map-surface relative h-full w-full overflow-hidden rounded-none bg-[#eef2f7]">
      <MapContainer
        center={[DEFAULT_TRIP_WEATHER_STOP.latitude, DEFAULT_TRIP_WEATHER_STOP.longitude]}
        zoom={10}
        zoomControl={false}
        scrollWheelZoom={false}
        attributionControl
        className="journey-map-canvas h-full w-full rounded-none"
        style={{ background: "#eef2f7" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={JOURNEY_LIGHT_TILES}
        />
        <ZoomControl position="bottomright" />
        <JourneyViewportController items={items} selectedItem={selectedItem} />

        {areaOverlays.map(({ center, item, location, radius, tone }) => {
          const isSelected = selectedItem?.id === item.id;
          const isDimmed = Boolean(selectedItem) && !isSelected;
          const areaStyle = getAreaToneStyle(tone);

          return (
            <Circle
              key={`area-${item.id}`}
              center={center}
              radius={radius}
              pathOptions={{
                color: areaStyle.color,
                fillColor: areaStyle.fillColor,
                fillOpacity: isDimmed ? 0.018 : isSelected ? 0.11 : 0.045,
                opacity: isDimmed ? 0.14 : isSelected ? 0.52 : 0.28,
                weight: isSelected ? 1.6 : 1,
              }}
              eventHandlers={{
                click: () => onSelect(item),
              }}
            >
              <Tooltip className="journey-map-tooltip" direction="top" offset={[0, -4]} opacity={1} permanent={isSelected}>
                <div className="space-y-0.5">
                  <div className="typography-metadata font-semibold text-foreground">{item.title}</div>
                  <div className="typography-label text-muted-foreground/80">
                    {getTypeMeta(item.type).label} • {getLocalizedLocationName(location)}
                  </div>
                </div>
              </Tooltip>
            </Circle>
          );
        })}

        {travelItems.map((item) => {
          const routePoints = getTravelPoints(item);
          if (routePoints.length < 2) {
            return null;
          }

          const isSelected = selectedItem?.id === item.id;
          const isDimmed = Boolean(selectedItem) && !isSelected;
          const curvedPath = getCurvedPath(
            routePoints[0],
            routePoints[1],
            resolveMapPresentation(item).routeCurvature ?? 0.1,
          );

          return (
            <Polyline
              key={item.id}
              positions={curvedPath}
              pathOptions={getRouteStyle(item, isSelected, isDimmed)}
              eventHandlers={{
                click: () => onSelect(item),
              }}
            />
          );
        })}

        {markers.map((marker) => {
          const markerState = resolveMarkerState(marker, selectedItem);
          const label =
            marker.items.length > 1
              ? `${getLocalizedLocationName(marker.location) || marker.location.name} • ${t("journey.map.itemCount", { count: marker.items.length })}`
              : getLocalizedLocationName(marker.location) || marker.location.name;

          return (
            <Marker
              key={marker.id}
              position={[marker.location.latitude as number, marker.location.longitude as number]}
              icon={createLocationPinIcon(markerState)}
              eventHandlers={{
                click: () => onSelect(marker.preferredItem),
              }}
            >
              <Tooltip
                className="journey-map-tooltip"
                direction="top"
                offset={[0, -16]}
                opacity={1}
                permanent={markerState === "selected" || markerState === "route-endpoint"}
              >
                <div className="space-y-0.5">
                  <div className="typography-metadata font-semibold text-foreground">{label}</div>
                  <div className="typography-label text-muted-foreground/80">{getTypeMeta(marker.preferredItem.type).label}</div>
                </div>
              </Tooltip>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

function DetailMeta({ label, value }: { label: string; value: string | null | undefined }) {
  const { t } = useTranslation("schedule");

  return (
    <div className="rounded-2xl border border-border/60 bg-background/72 p-3">
      <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-medium text-foreground">{value || t("journey.detail.noValue")}</p>
    </div>
  );
}

function TimelineCard({
  item,
  isSelected,
  onClick,
}: {
  item: JourneyItemViewModel;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation("schedule");
  const meta = getTypeMeta(item.type);
  const Icon = meta.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group w-full rounded-[1.15rem] border p-3 text-left transition-all",
        isSelected
          ? "border-border bg-accent/80 shadow-[0_14px_30px_rgba(0,0,0,0.28)]"
          : "border-border/70 bg-background/76 hover:bg-accent/60",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border",
            isSelected ? "border-border bg-primary text-primary-foreground" : "border-border bg-card/70 text-foreground/85",
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="typography-metadata font-semibold uppercase tracking-[0.16em] text-muted-foreground">{meta.label}</p>
            {item.status && (
              <span className="shrink-0 rounded-full border border-border bg-card/80 px-2 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-foreground/85">
                {getJourneyStatusLabel(item.status)}
              </span>
            )}
          </div>
          <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-foreground">{item.title}</p>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{getItemHeadlineRoute(item)}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 typography-metadata text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1">
              <Clock3 className="h-3 w-3" />
              <span className="truncate">{getItemTimeLabel(item)}</span>
            </span>
            {item.viewerAssigned && <span className="text-foreground">{t("journey.detail.assigned")}</span>}
          </div>
        </div>
      </div>
    </button>
  );
}

function JourneyDetailPanel({
  item,
  fallbackImages,
  onOpenImage,
  onOpenSeatMap,
  onHotlineClick,
  onClearSelection,
}: {
  item: JourneyItemViewModel | null;
  fallbackImages: string[];
  onOpenImage: (url: string, item: JourneyItemViewModel) => void;
  onOpenSeatMap: (item: JourneyItemViewModel) => void;
  onHotlineClick: (item: JourneyItemViewModel) => void;
  onClearSelection: () => void;
}) {
  const { t } = useTranslation("schedule");

  if (!item) {
    return (
      <div className="flex h-full items-center justify-center rounded-[1.75rem] border border-border/60 bg-card/88 p-6 text-center backdrop-blur-md sm:backdrop-blur-xl">
        <div>
          <p className="typography-metadata font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("journey.detail.selected")}</p>
          <h3 className="mt-3 text-2xl font-semibold text-foreground">{t("journey.detail.emptyTitle")}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{t("journey.detail.emptyDescription")}</p>
        </div>
      </div>
    );
  }

  const meta = getTypeMeta(item.type);
  const heroImage = getPrimaryDetailImage(item, fallbackImages);
  const detailDocument = resolveJourneyDetailDocument(item);
  const description = resolveJourneyDetailCopy(item);
  const seatMapUrl = typeof item.metadata.seat_map_url === "string" ? item.metadata.seat_map_url : item.flight?.seat_map_url;
  const seatNumber = typeof item.metadata.seat_number === "string" ? item.metadata.seat_number : item.flight?.seat_number;
  const previewImage = getPrimaryDetailImage(item, fallbackImages);
  const contactPhoneHref = item.contact?.phone ? `tel:${item.contact.phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border/60 bg-card/88 backdrop-blur-md sm:backdrop-blur-xl">
      <div className="relative h-52 w-full overflow-hidden border-b border-border/60">
        {heroImage ? (
          <button type="button" onClick={() => onOpenImage(heroImage, item)} className="h-full w-full text-left">
            <img src={heroImage} alt={item.title} className="h-full w-full object-cover" />
          </button>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-card via-card to-background">
            <meta.icon className="h-10 w-10 text-foreground/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />
        <button
          type="button"
          onClick={onClearSelection}
          className="absolute right-4 top-4 rounded-full border border-border bg-background/82 p-2 text-foreground transition-colors hover:bg-background"
          aria-label={t("journey.detail.closePanel")}
        >
          <X className="h-4 w-4" />
        </button>
        <div className="absolute bottom-4 left-5 right-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-primary-foreground sm:tracking-[0.18em]">{meta.label}</span>
            {item.viewerAssigned && (
              <span className="rounded-full border border-border bg-accent/60 px-3 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-foreground sm:tracking-[0.18em]">
                {t("journey.detail.assigned")}
              </span>
            )}
          </div>
          <h2 className="mt-3 text-3xl font-semibold text-foreground">{item.title}</h2>
          <p className="mt-2 text-sm text-foreground/85">{getItemHeadlineRoute(item)}</p>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto overscroll-y-contain p-5">
        <div className="grid grid-cols-2 gap-3">
          <DetailMeta label={t("journey.labels.time")} value={getItemTimeLabel(item)} />
          <DetailMeta label={t("journey.labels.status")} value={getJourneyStatusLabel(item.status)} />
        </div>

        {item.type === "flight" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <DetailMeta label={t("journey.labels.airline")} value={item.flight?.airline || null} />
              <DetailMeta label={t("journey.labels.flight")} value={item.flight?.code || item.title} />
              <DetailMeta label={t("journey.labels.departure")} value={`${item.flight?.origin_airport || "—"} • ${formatDateTime(item.startsAt)}`} />
              <DetailMeta label={t("journey.labels.arrival")} value={`${item.flight?.destination_airport || "—"} • ${formatDateTime(item.endsAt)}`} />
              <DetailMeta
                label={t("journey.labels.terminalGate")}
                value={
                  [item.flight?.departure_terminal, item.flight?.departure_gate].filter(Boolean).join(" • ") ||
                  [item.flight?.arrival_terminal, item.flight?.arrival_gate].filter(Boolean).join(" • ")
                }
              />
              <DetailMeta label={t("journey.labels.duration")} value={formatDuration(item.flight?.duration_minutes)} />
              <DetailMeta label={t("journey.labels.baggage")} value={item.flight?.baggage_info || null} />
              <DetailMeta label={t("journey.labels.seat")} value={seatNumber || null} />
            </div>

            <div className="flex flex-col gap-3">
              {seatMapUrl && (
                <Button asChild className="h-11 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90">
                  <a
                    href={seatMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => onOpenSeatMap(item)}
                  >
                    {t("journey.actions.viewSeatMap")}
                  </a>
                </Button>
              )}
            </div>
          </>
        )}

        {item.type === "transfer" && (
          <div className="grid grid-cols-2 gap-3">
            <DetailMeta
              label={t("journey.labels.vehicle")}
              value={(typeof item.metadata.vehicle_type === "string" && item.metadata.vehicle_type) || getTransportModeLabel(item.transportMode) || null}
            />
            <DetailMeta
              label={t("journey.labels.pickupPoint")}
              value={(typeof item.metadata.pickup_point === "string" && item.metadata.pickup_point) || getLocalizedLocationName(item.fromLocation) || null}
            />
            <DetailMeta
              label={t("journey.labels.dropoffPoint")}
              value={(typeof item.metadata.dropoff_point === "string" && item.metadata.dropoff_point) || getLocalizedLocationName(item.toLocation) || getLocalizedLocationName(item.primaryLocation) || null}
            />
            <DetailMeta
              label={t("journey.labels.estimatedArrival")}
              value={(typeof item.metadata.estimated_arrival === "string" && item.metadata.estimated_arrival) || formatDateTime(item.endsAt)}
            />
          </div>
        )}

        {item.type === "activity" && (
          <div className="grid gap-3">
            <DetailMeta label={t("journey.labels.destination")} value={getLocalizedLocationName(item.primaryLocation) || item.scheduleSource?.location || null} />
            <DetailMeta label={t("journey.labels.timeRange")} value={(typeof item.metadata.time_range === "string" && item.metadata.time_range) || item.subtitle} />
          </div>
        )}

        {item.type === "stay" && (
          <div className="grid grid-cols-2 gap-3">
            <DetailMeta label={t("journey.labels.hotel")} value={getLocalizedLocationName(item.primaryLocation) || item.title} />
            <DetailMeta label={t("journey.labels.address")} value={item.primaryLocation?.address || (typeof item.metadata.address === "string" ? item.metadata.address : null)} />
            <DetailMeta label={t("journey.labels.roomBuilding")} value={typeof item.metadata.room === "string" ? item.metadata.room : null} />
            <DetailMeta
              label={t("journey.labels.checkInNote")}
              value={
                (typeof item.metadata.check_in_note === "string" && item.metadata.check_in_note) ||
                (typeof item.metadata.check_out_note === "string" && item.metadata.check_out_note) ||
                item.notes
              }
            />
          </div>
        )}

        {item.contact && (
          <div className="rounded-[1.35rem] border border-border/60 bg-card/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card/80 text-foreground">
                  <UserRound className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.contact.name}</p>
                  <p className="text-xs text-muted-foreground">{item.contact.role || t("journey.detail.contactFallback")} • {item.contact.phone}</p>
                </div>
              </div>
              {contactPhoneHref && (
                <Button asChild variant="outline" className="h-10 rounded-full border-border bg-transparent px-4 text-xs text-foreground hover:bg-accent/70">
                  <a href={contactPhoneHref} onClick={() => onHotlineClick(item)}>
                    <Phone className="mr-2 h-3.5 w-3.5" />
                    {t("journey.actions.call")}
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}

        {(detailDocument || description) && (
          <div className="rounded-[1.35rem] border border-border/60 bg-card/70 p-4">
            <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("journey.detail.notes")}</p>
            {detailDocument ? (
              <RichTextDocumentView document={detailDocument} fallback={description} className="mt-3" />
            ) : (
              <p className="mt-3 text-sm leading-6 text-foreground/85">{description}</p>
            )}
          </div>
        )}

        {(item.imageUrls.length > 0 || fallbackImages.length > 0) && (
          <div className="rounded-[1.35rem] border border-border/60 bg-card/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("journey.detail.imageLibrary")}</p>
                <p className="mt-1 text-sm text-foreground/85">{t("journey.detail.imageLibraryDescription")}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (!previewImage) {
                    return;
                  }

                  onOpenImage(previewImage, item);
                }}
              >
                <Images className="mr-2 h-4 w-4" />
                {t("journey.detail.openLargeImage")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function JourneyLoadingState({ mode }: { mode: "standalone" | "embedded" }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-card/85",
        mode === "standalone" ? "h-[calc(var(--app-dvh)-7.5rem)] min-h-[32rem]" : "h-full min-h-[32rem] md:min-h-[680px]",
      )}
    >
      <div className="absolute inset-0 animate-pulse bg-card/80" />
      <div className="absolute left-4 top-4 h-34 w-[calc(100%-2rem)] rounded-[1.5rem] border border-border/60 bg-card/80 md:left-5 md:h-36 md:w-80" />
      <div className="absolute bottom-5 left-5 hidden h-72 w-[22rem] rounded-[1.5rem] border border-border/60 bg-card/80 xl:block" />
      <div className="absolute right-5 top-5 hidden h-[calc(100%_-_2.5rem)] w-[24rem] rounded-[1.5rem] border border-border/60 bg-card/80 xl:block" />
    </div>
  );
}

function JourneyMapPlaceholder() {
  return (
    <div className="journey-map-surface relative h-full w-full overflow-hidden rounded-none bg-[#eef2f7]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.82),rgba(238,242,247,0.92)_36%,rgba(226,232,240,0.98)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/70 to-transparent" />
      <div className="absolute inset-x-[12%] top-[24%] h-px bg-slate-300/70" />
      <div className="absolute inset-x-[16%] top-[52%] h-px bg-slate-300/55" />
      <div className="absolute left-[18%] top-[30%] h-4 w-4 rounded-full bg-sky-500/85 shadow-[0_10px_20px_rgba(37,99,235,0.22)]" />
      <div className="absolute right-[20%] top-[44%] h-5 w-5 rounded-full bg-teal-500/80 shadow-[0_10px_20px_rgba(13,148,136,0.22)]" />
      <div className="absolute left-[46%] top-[58%] h-4 w-4 rounded-full bg-slate-500/75 shadow-[0_10px_20px_rgba(71,85,105,0.18)]" />
      <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full border border-white/80 bg-white/88 px-3 py-2 text-slate-500 shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
        <MapPinned className="h-3.5 w-3.5" />
        <span className="h-2 w-2 animate-pulse rounded-full bg-sky-500" />
      </div>
    </div>
  );
}

export function JourneyExperience({
  payload,
  isLoading = false,
  mode = "standalone",
  showHiddenItems = false,
  selectedItemId,
  onSelectedItemChange,
  onSelectedItemResolved,
  onFilterChange,
  onScopeChange,
  onMapInteraction,
  onImageOpen,
  onSeatMapOpen,
  onHotlineClick,
}: JourneyExperienceProps) {
  const { t, i18n } = useTranslation("schedule");
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<JourneyFilter>("all");
  const [scope, setScope] = useState<JourneyScope>("full-trip");
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [isMapFocusMode, setIsMapFocusMode] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const summaryPanelRef = useRef<HTMLDivElement | null>(null);
  const [desktopTimelineTop, setDesktopTimelineTop] = useState(360);
  const shouldDeferMap = useMediaQuery("(max-width: 1023px)");
  const [isMapReady, setIsMapReady] = useState(() => !shouldDeferMap);

  const resolvedSelectedId = selectedItemId !== undefined ? selectedItemId : internalSelectedId;
  const previewItems = useMemo(
    () => (showHiddenItems ? payload?.items || [] : (payload?.items || []).filter((item) => item.isVisible)),
    [payload?.items, showHiddenItems],
  );
  const visibleItems = useMemo(() => filterJourneyItems(previewItems, filter, scope), [filter, previewItems, scope]);
  const selectedItem = useMemo(
    () => visibleItems.find((item) => item.id === resolvedSelectedId) || null,
    [resolvedSelectedId, visibleItems],
  );

  const fallbackImagesQuery = useJourneyFallbackImages(
    selectedItem?.imageUrls.length ? null : selectedItem?.imageLocationLabel || null,
    Boolean(selectedItem && selectedItem.imageUrls.length === 0),
  );
  const filters = useMemo<Array<{ key: JourneyFilter; label: string }>>(
    () => [
      { key: "all", label: t("journey.filters.all") },
      { key: "flight", label: t("journey.filters.flight") },
      { key: "transfer", label: t("journey.filters.transfer") },
      { key: "activity", label: t("journey.filters.activity") },
      { key: "stay", label: t("journey.filters.stay") },
    ],
    [i18n.language, t],
  );
  const scopes = useMemo<Array<{ key: JourneyScope; label: string }>>(
    () => [
      { key: "today", label: getJourneyScopeLabel("today") },
      { key: "full-trip", label: getJourneyScopeLabel("full-trip") },
    ],
    [i18n.language],
  );
  const summaryItems = visibleItems.length > 0 ? visibleItems : payload?.items || [];
  const routeSummary = useMemo(() => resolveSummary({ items: summaryItems }).routeSummary, [summaryItems, i18n.language]);
  const summaryTripDays = new Set(summaryItems.map((item) => item.tripDay).filter((value): value is number => typeof value === "number")).size;
  const summaryLegs = summaryItems.filter((item) => item.type === "flight" || item.type === "transfer" || getItemRoutePoints(item).length > 1).length;
  const selectedTypeLabel = selectedItem ? getTypeMeta(selectedItem.type).label : t("journey.summary.noneSelected");

  useEffect(() => {
    if (selectedItemId !== undefined) {
      return;
    }

    if (visibleItems.length === 0) {
      setInternalSelectedId(null);
      return;
    }

    if (!resolvedSelectedId || !visibleItems.some((item) => item.id === resolvedSelectedId)) {
      setInternalSelectedId(visibleItems[0].id);
    }
  }, [resolvedSelectedId, selectedItemId, visibleItems]);

  useEffect(() => {
    if (!isMapFocusMode) {
      return;
    }

    setMobileExpanded(false);
  }, [isMapFocusMode]);

  useEffect(() => {
    if (!shouldDeferMap) {
      setIsMapReady(true);
      return;
    }

    setIsMapReady(false);
    const idleHandle = scheduleIdleTask(() => {
      setIsMapReady(true);
    }, { timeout: 1000, fallbackDelay: 280 });

    return () => {
      cancelIdleTask(idleHandle);
    };
  }, [shouldDeferMap]);

  useEffect(() => {
    const node = summaryPanelRef.current;
    if (!node) {
      return;
    }

    const updateOffset = () => {
      const nextHeight = Math.ceil(node.getBoundingClientRect().height);
      setDesktopTimelineTop(nextHeight + 40);
    };

    updateOffset();
    window.addEventListener("resize", updateOffset);

    if (typeof ResizeObserver === "undefined") {
      return () => {
        window.removeEventListener("resize", updateOffset);
      };
    }

    const observer = new ResizeObserver(updateOffset);
    observer.observe(node);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateOffset);
    };
  }, [payload?.items.length, routeSummary, selectedItem?.id, filter, scope]);

  if (isLoading) {
    return <JourneyLoadingState mode={mode} />;
  }

  if (!payload?.items.length) {
    return (
        <div
          className={cn(
            "relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-card/80",
            mode === "standalone" ? "h-[calc(var(--app-dvh)-7.5rem)] min-h-[32rem]" : "h-full min-h-[32rem] md:min-h-[680px]",
          )}
        >
          <div className="absolute inset-0 opacity-30">
            {isMapReady ? <JourneyMapCanvas items={[]} selectedItem={null} onSelect={() => undefined} /> : <JourneyMapPlaceholder />}
          </div>
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-lg rounded-[1.75rem] border border-border bg-card/80 p-8 text-center backdrop-blur-xl">
            <p className="typography-metadata font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t("journey.title")}</p>
            <h2 className="mt-3 text-4xl font-semibold text-foreground">{t("journey.empty.title")}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {t("journey.empty.description")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const setSelected = (itemId: string | null) => {
    if (selectedItemId === undefined) {
      setInternalSelectedId(itemId);
    }

    const nextSelectedItem =
      (itemId ? previewItems.find((item) => item.id === itemId) : null) ??
      (itemId ? payload?.items.find((item) => item.id === itemId) : null) ??
      null;

    onSelectedItemChange?.(itemId);
    onSelectedItemResolved?.(nextSelectedItem);
  };

  const handleMapSelect = (item: JourneyItemViewModel) => {
    onMapInteraction?.(item);
    setSelected(item.id);
  };

  return (
      <div
        className={cn(
          "relative overflow-hidden rounded-[1.75rem] border border-border/60 bg-background",
          mode === "standalone" ? "h-[calc(var(--app-dvh)-7.5rem)] min-h-[32rem]" : "h-full min-h-[32rem] md:min-h-[680px]",
        )}
      >
      <div className="absolute inset-0">
        {isMapReady ? (
          <JourneyMapCanvas items={visibleItems} selectedItem={selectedItem} onSelect={handleMapSelect} />
        ) : (
          <JourneyMapPlaceholder />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/55 via-transparent to-background/70" />
      </div>

      <div className="absolute right-4 top-4 z-[560] md:right-6 md:top-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsMapFocusMode((current) => !current)}
          className="h-10 max-w-[11rem] rounded-full border border-border bg-card/88 px-4 text-xs font-semibold text-foreground shadow-[0_12px_28px_rgba(0,0,0,0.18)] backdrop-blur-md hover:bg-card sm:backdrop-blur-xl"
        >
          <MapPinned className="mr-2 h-4 w-4" />
          {isMapFocusMode ? t("journey.actions.showPanels") : t("journey.actions.fullMap")}
        </Button>
      </div>

      <div
        className={cn(
          "absolute left-4 right-4 top-4 z-[500] transition-all duration-300 md:left-6 md:right-auto md:w-[19rem] 2xl:w-[21rem]",
          isMapFocusMode && "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <div ref={summaryPanelRef} className="rounded-[1.6rem] border border-border bg-card/88 p-4 backdrop-blur-md sm:p-5 sm:backdrop-blur-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="typography-label font-semibold uppercase tracking-[0.24em] text-muted-foreground">{t("journey.title")}</p>
              <h1 className="mt-2 text-[1.7rem] font-semibold leading-tight text-foreground 2xl:text-3xl">{t("journey.title")}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{routeSummary}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card/80 text-foreground">
              <Route className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {filters.map((entry) => (
              <button
                key={entry.key}
                type="button"
                onClick={() => {
                  setFilter(entry.key);
                  onFilterChange?.(entry.key);
                }}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 typography-metadata font-semibold transition-colors",
                  filter === entry.key ? "bg-primary text-primary-foreground" : "bg-accent/60 text-foreground/85 hover:bg-accent/80",
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {scopes.map((entry) => (
              <button
                key={entry.key}
                type="button"
                onClick={() => {
                  setScope(entry.key);
                  onScopeChange?.(entry.key);
                }}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 typography-metadata font-semibold transition-colors",
                  scope === entry.key
                    ? "border-white bg-accent/80 text-foreground"
                    : "border-border bg-transparent text-muted-foreground hover:border-border hover:text-foreground",
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 text-left">
            <div className="rounded-2xl border border-border/60 bg-background/72 p-3">
              <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("journey.labels.tripDays")}</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{summaryTripDays || payload.summary.tripDays}</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/72 p-3">
              <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("journey.labels.totalLegs")}</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{summaryLegs || payload.summary.totalLegs}</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/72 p-3">
              <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("journey.labels.selected")}</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{selectedTypeLabel}</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/72 p-3">
              <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("journey.labels.status")}</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{getJourneyStatusLabel(selectedItem?.status || null)}</p>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "absolute bottom-6 left-6 z-[500] hidden w-[20rem] transition-all duration-300 xl:block 2xl:w-[22rem]",
          isMapFocusMode && "pointer-events-none translate-x-[-1rem] opacity-0",
        )}
        style={{ top: desktopTimelineTop }}
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-border bg-card/80 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <div>
              <p className="typography-label font-semibold uppercase tracking-[0.22em] text-muted-foreground">{t("journey.timeline.title")}</p>
              <p className="mt-1 text-sm text-foreground/85">{t("journey.timeline.itemsVisible", { count: visibleItems.length })}</p>
            </div>
            <MapPinned className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="custom-scrollbar flex-1 space-y-2 overflow-y-auto overscroll-y-contain p-3">
            {visibleItems.map((item) => (
              <TimelineCard key={item.id} item={item} isSelected={selectedItem?.id === item.id} onClick={() => setSelected(item.id)} />
            ))}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "absolute bottom-6 right-6 top-6 z-[500] hidden w-[22rem] transition-all duration-300 xl:block 2xl:w-[24rem]",
          isMapFocusMode && "pointer-events-none translate-x-4 opacity-0",
        )}
      >
        <JourneyDetailPanel
          item={selectedItem}
          fallbackImages={fallbackImagesQuery.data || []}
          onOpenImage={(url, item) => {
            setLightboxImage(url);
            onImageOpen?.(item);
          }}
          onOpenSeatMap={(item) => onSeatMapOpen?.(item)}
          onHotlineClick={(item) => onHotlineClick?.(item)}
          onClearSelection={() => setSelected(null)}
        />
      </div>

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-[500] transition-all duration-300 xl:hidden",
          isMapFocusMode && "pointer-events-none translate-y-full opacity-0",
        )}
      >
        <div
          className={cn(
            "rounded-t-[1.75rem] border border-border bg-card/92 backdrop-blur-md transition-[height] duration-300 sm:backdrop-blur-xl",
            mobileExpanded ? "h-auto" : "h-[11.5rem]",
          )}
          style={mobileExpanded ? { height: "min(72vh, calc(var(--app-dvh) - 5.5rem - var(--app-safe-top)))" } : undefined}
        >
          <button
            type="button"
            onClick={() => setMobileExpanded((current) => !current)}
            className="mx-auto mt-3 flex h-8 w-12 items-center justify-center rounded-full bg-accent/80 text-foreground/85"
            aria-label={mobileExpanded ? t("journey.mobile.collapse") : t("journey.mobile.expand")}
          >
            <ChevronUp className={cn("h-4 w-4 transition-transform", mobileExpanded && "rotate-180")} />
          </button>

          <div className="custom-scrollbar h-[calc(100%_-_3rem)] overflow-y-auto overscroll-y-contain px-4 pb-5">
            {selectedItem && (
              <div className="mb-4 rounded-[1.35rem] border border-border/60 bg-card/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="typography-label font-semibold uppercase tracking-[0.2em] text-muted-foreground">{getTypeMeta(selectedItem.type).label}</p>
                    <p className="mt-2 text-lg font-semibold text-foreground">{selectedItem.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{getItemHeadlineRoute(selectedItem)}</p>
                  </div>
                  <span className="rounded-full border border-border px-3 py-1 typography-label font-semibold uppercase tracking-[0.16em] text-foreground/85">
                    {getJourneyStatusLabel(selectedItem.status)}
                  </span>
                </div>
              </div>
            )}

            {mobileExpanded && (
              <div className="space-y-4">
                <div className="space-y-2">
                  {visibleItems.map((item) => (
                    <TimelineCard key={item.id} item={item} isSelected={selectedItem?.id === item.id} onClick={() => setSelected(item.id)} />
                  ))}
                </div>

                <JourneyDetailPanel
                  item={selectedItem}
                  fallbackImages={fallbackImagesQuery.data || []}
                  onOpenImage={(url, item) => {
                    setLightboxImage(url);
                    onImageOpen?.(item);
                  }}
                  onOpenSeatMap={(item) => onSeatMapOpen?.(item)}
                  onHotlineClick={(item) => onHotlineClick?.(item)}
                  onClearSelection={() => setSelected(null)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {lightboxImage && (
        <div className="absolute inset-0 z-[600] flex items-center justify-center bg-background/88 p-6">
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute right-5 top-5 rounded-full border border-border bg-background/78 p-2 text-foreground"
            aria-label={t("journey.lightbox.close")}
          >
            <X className="h-4 w-4" />
          </button>
          <img src={lightboxImage} alt={t("journey.lightbox.alt")} className="max-h-full max-w-full rounded-[1.5rem] object-contain shadow-2xl" />
        </div>
      )}

      <div
        className={cn(
          "absolute right-6 bottom-6 z-[500] hidden items-center gap-2 transition-all duration-300 md:flex",
          isMapFocusMode && "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <div className="rounded-full border border-border bg-card/80 px-3 py-2 typography-metadata font-semibold uppercase tracking-[0.16em] text-muted-foreground backdrop-blur-xl">
          <CalendarDays className="mr-2 inline h-3.5 w-3.5" />
          {getJourneyVersionStatusLabel(payload.version?.status)}
        </div>
      </div>
    </div>
  );
}
