import type { Database } from "@/types/database";

export type JourneyItemType = Database["public"]["Enums"]["journey_item_type"];
export type JourneyFilter = "all" | Exclude<JourneyItemType, "note">;
export type JourneyScope = "today" | "full-trip";
export type JourneyVersionStatus = Database["public"]["Enums"]["journey_version_status"];
export type TransportMode = Database["public"]["Enums"]["transport_mode"];
export type LocationType = Database["public"]["Enums"]["location_type"];

export type FlightRow = Database["public"]["Tables"]["flights"]["Row"];
export type ScheduleItemRow = Database["public"]["Tables"]["schedule_items"]["Row"];
export type ScheduleImageRow = Database["public"]["Tables"]["schedule_item_images"]["Row"];
export type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];
export type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
export type JourneyVersionRow = Database["public"]["Tables"]["journey_versions"]["Row"];
export type JourneyItemRow = Database["public"]["Tables"]["journey_items"]["Row"];

export type JourneyItemStatus = "upcoming" | "active" | "completed" | null;

export interface JourneyLocation extends LocationRow {}

export interface JourneyContact extends ContactRow {}

export interface JourneyScheduleSource extends ScheduleItemRow {
  images: ScheduleImageRow[];
}

export interface JourneyViewerContext {
  userId: string | null;
  assignedFlightIds: string[];
}

export interface JourneyItemViewModel {
  id: string;
  versionId: string;
  tripDay: number | null;
  sortOrder: number;
  type: JourneyItemType;
  transportMode: TransportMode | null;
  title: string;
  subtitle: string | null;
  startsAt: string | null;
  endsAt: string | null;
  primaryLocation: JourneyLocation | null;
  fromLocation: JourneyLocation | null;
  toLocation: JourneyLocation | null;
  contact: JourneyContact | null;
  flight: FlightRow | null;
  scheduleSource: JourneyScheduleSource | null;
  isVisible: boolean;
  isHighlight: boolean;
  notes: string | null;
  adminNotes: string | null;
  metadata: Record<string, unknown>;
  imageUrls: string[];
  imageLocationLabel: string | null;
  sourceKind: "flight" | "schedule_item" | "manual";
  viewerAssigned: boolean;
  status: JourneyItemStatus;
}

export interface JourneySummary {
  tripDays: number;
  totalLegs: number;
  routeSummary: string;
}

export interface JourneyPayload {
  version: JourneyVersionRow | null;
  items: JourneyItemViewModel[];
  locations: JourneyLocation[];
  contacts: JourneyContact[];
  viewer: JourneyViewerContext;
  summary: JourneySummary;
}
