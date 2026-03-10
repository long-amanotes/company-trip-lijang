import i18n from "@/i18n";
import { DEFAULT_TRIP_WEATHER_STOP } from "@/modules/home/lib/trip-config";
import { resolveJourneyItemStatus, resolveSummary } from "@/modules/journey/lib/journeySelectors";
import type {
  ContactRow,
  FlightRow,
  JourneyItemRow,
  JourneyItemViewModel,
  JourneyLocation,
  JourneyPayload,
  JourneyScheduleSource,
  JourneyVersionRow,
  LocationRow,
  ScheduleImageRow,
  ScheduleItemRow,
} from "@/modules/journey/types/journey.types";
import { supabaseClient } from "@/utility/supabase-client";

function normalizeMetadata(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function buildImageUrls(scheduleSource: JourneyScheduleSource | null, primaryLocation: JourneyLocation | null) {
  const scheduleImages = scheduleSource?.images.map((image) => image.image_url) || [];
  const locationImages = primaryLocation?.cover_image_url ? [primaryLocation.cover_image_url] : [];

  return Array.from(new Set([...scheduleImages, ...locationImages]));
}

function resolveImageLocationLabel(item: JourneyItemViewModel) {
  return item.primaryLocation?.name || item.toLocation?.name || item.fromLocation?.name || item.scheduleSource?.location || null;
}

function resolveSourceKind(row: JourneyItemRow): JourneyItemViewModel["sourceKind"] {
  if (row.flight_id) {
    return "flight";
  }

  if (row.schedule_item_id) {
    return "schedule_item";
  }

  return "manual";
}

async function getViewerAllocation() {
  const { data: authData } = await supabaseClient.auth.getUser();
  const userId = authData.user?.id ?? null;

  if (!userId) {
    return {
      userId,
      assignedFlightIds: [],
    };
  }

  const { data } = await supabaseClient
    .from("user_allocations")
    .select("outbound_flight_id, return_flight_id")
    .eq("user_id", userId)
    .maybeSingle();

  const assignedFlightIds = [data?.outbound_flight_id, data?.return_flight_id].filter((value): value is string => Boolean(value));

  return {
    userId,
    assignedFlightIds,
  };
}

async function fetchJourneyVersion(mode: "draft" | "published") {
  let query = supabaseClient.from("journey_versions").select("*");

  if (mode === "published") {
    query = query.eq("status", "published").order("published_at", { ascending: false, nullsFirst: false }).limit(1);
  } else {
    query = query.eq("status", "draft").order("updated_at", { ascending: false }).limit(1);
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    throw error;
  }

  return (data as JourneyVersionRow | null) ?? null;
}

async function fetchJourneyItems(versionId: string) {
  const { data, error } = await supabaseClient
    .from("journey_items")
    .select("*")
    .eq("journey_version_id", versionId)
    .order("trip_day", { ascending: true, nullsFirst: false })
    .order("sort_order", { ascending: true })
    .order("starts_at", { ascending: true, nullsFirst: false });

  if (error) {
    throw error;
  }

  return (data as JourneyItemRow[] | null) ?? [];
}

async function fetchLocations(ids: string[]) {
  if (ids.length === 0) {
    return [] as LocationRow[];
  }

  const { data, error } = await supabaseClient.from("locations").select("*").in("id", ids);
  if (error) {
    throw error;
  }

  return (data as LocationRow[] | null) ?? [];
}

async function fetchContacts(ids: string[]) {
  if (ids.length === 0) {
    return [] as ContactRow[];
  }

  const { data, error } = await supabaseClient.from("contacts").select("*").in("id", ids);
  if (error) {
    throw error;
  }

  return (data as ContactRow[] | null) ?? [];
}

async function fetchFlights(ids: string[]) {
  if (ids.length === 0) {
    return [] as FlightRow[];
  }

  const { data, error } = await supabaseClient.from("flights").select("*").in("id", ids);
  if (error) {
    throw error;
  }

  return (data as FlightRow[] | null) ?? [];
}

async function fetchScheduleSources(ids: string[]) {
  if (ids.length === 0) {
    return [] as JourneyScheduleSource[];
  }

  const [{ data: scheduleItems, error: scheduleError }, { data: images, error: imageError }] = await Promise.all([
    supabaseClient.from("schedule_items").select("*").in("id", ids),
    supabaseClient.from("schedule_item_images").select("*").in("schedule_item_id", ids).order("sort_order", { ascending: true }),
  ]);

  if (scheduleError) {
    throw scheduleError;
  }

  if (imageError) {
    throw imageError;
  }

  const imageMap = new Map<string, ScheduleImageRow[]>();
  for (const image of (images as ScheduleImageRow[] | null) ?? []) {
    const current = imageMap.get(image.schedule_item_id) || [];
    current.push(image);
    imageMap.set(image.schedule_item_id, current);
  }

  return ((scheduleItems as ScheduleItemRow[] | null) ?? []).map((item) => ({
    ...item,
    images: imageMap.get(item.id) || [],
  }));
}

function toLocationMap(locations: JourneyLocation[]) {
  return new Map(locations.map((location) => [location.id, location]));
}

function toContactMap(contacts: ContactRow[]) {
  return new Map(contacts.map((contact) => [contact.id, contact]));
}

function toFlightMap(flights: FlightRow[]) {
  return new Map(flights.map((flight) => [flight.id, flight]));
}

function toScheduleMap(scheduleSources: JourneyScheduleSource[]) {
  return new Map(scheduleSources.map((source) => [source.id, source]));
}

function mapJourneyItems(
  rows: JourneyItemRow[],
  locations: JourneyLocation[],
  contacts: ContactRow[],
  flights: FlightRow[],
  scheduleSources: JourneyScheduleSource[],
  assignedFlightIds: string[],
) {
  const locationMap = toLocationMap(locations);
  const contactMap = toContactMap(contacts);
  const flightMap = toFlightMap(flights);
  const scheduleMap = toScheduleMap(scheduleSources);

  return rows.map((row) => {
    const primaryLocation = row.primary_location_id ? locationMap.get(row.primary_location_id) || null : null;
    const fromLocation = row.from_location_id ? locationMap.get(row.from_location_id) || null : null;
    const toLocation = row.to_location_id ? locationMap.get(row.to_location_id) || null : null;
    const contact = row.primary_contact_id ? contactMap.get(row.primary_contact_id) || null : null;
    const flight = row.flight_id ? flightMap.get(row.flight_id) || null : null;
    const scheduleSource = row.schedule_item_id ? scheduleMap.get(row.schedule_item_id) || null : null;

    const baseItem: JourneyItemViewModel = {
      id: row.id,
      versionId: row.journey_version_id,
      tripDay: row.trip_day,
      sortOrder: row.sort_order,
      type: row.type,
      transportMode: row.transport_mode,
      title: row.title,
      subtitle: row.subtitle,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      primaryLocation,
      fromLocation,
      toLocation,
      contact,
      flight,
      scheduleSource,
      isVisible: row.is_visible,
      isHighlight: row.is_highlight,
      notes: row.notes,
      adminNotes: row.admin_notes,
      metadata: normalizeMetadata(row.metadata_json),
      imageUrls: [],
      imageLocationLabel: null,
      sourceKind: resolveSourceKind(row),
      viewerAssigned: Boolean(row.flight_id && assignedFlightIds.includes(row.flight_id)),
      status: resolveJourneyItemStatus(row.starts_at, row.ends_at),
    };

    const imageUrls = buildImageUrls(scheduleSource, primaryLocation);

    return {
      ...baseItem,
      imageUrls,
      imageLocationLabel: resolveImageLocationLabel({ ...baseItem, imageUrls, imageLocationLabel: null }),
    };
  });
}

export async function fetchJourneyPayload(mode: "draft" | "published" = "published"): Promise<JourneyPayload> {
  const version = await fetchJourneyVersion(mode);

  if (!version) {
    return {
      version: null,
      items: [],
      locations: [],
      contacts: [],
      viewer: await getViewerAllocation(),
      summary: {
        tripDays: 0,
        totalLegs: 0,
        routeSummary: i18n.t("schedule:journey.routeSummaryFallback"),
      },
    };
  }

  const rows = await fetchJourneyItems(version.id);
  const locationIds = Array.from(
    new Set(
      rows.flatMap((row) => [row.primary_location_id, row.from_location_id, row.to_location_id]).filter((value): value is string => Boolean(value)),
    ),
  );
  const contactIds = Array.from(new Set(rows.map((row) => row.primary_contact_id).filter((value): value is string => Boolean(value))));
  const flightIds = Array.from(new Set(rows.map((row) => row.flight_id).filter((value): value is string => Boolean(value))));
  const scheduleIds = Array.from(new Set(rows.map((row) => row.schedule_item_id).filter((value): value is string => Boolean(value))));

  const [locations, contacts, flights, scheduleSources, viewer] = await Promise.all([
    fetchLocations(locationIds),
    fetchContacts(contactIds),
    fetchFlights(flightIds),
    fetchScheduleSources(scheduleIds),
    getViewerAllocation(),
  ]);

  const items = mapJourneyItems(rows, locations, contacts, flights, scheduleSources, viewer.assignedFlightIds);

  return {
    version,
    items,
    locations,
    contacts,
    viewer,
    summary: resolveSummary({ items }),
  };
}

export async function fetchLocationFallbackImages(location: string) {
  const query = location || DEFAULT_TRIP_WEATHER_STOP.locationLabel;
  const { data, error } = await supabaseClient.functions.invoke("location-images", {
    body: {
      location: query,
    },
  });

  if (error) {
    throw error;
  }

  const images = Array.isArray(data?.images) ? data.images : [];
  return images
    .map((image: { regular?: unknown }) => (typeof image?.regular === "string" ? image.regular : null))
    .filter((value: string | null): value is string => Boolean(value));
}
