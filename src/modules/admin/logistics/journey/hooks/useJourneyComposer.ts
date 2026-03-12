import { useQuery, useQueryClient } from "@tanstack/react-query";

import { isRichTextDocument } from "@/lib/rich-text";
import { journeyKeys, useJourneyData } from "@/modules/journey/hooks/useJourneyData";
import { fetchJourneyPayload } from "@/modules/journey/lib/journeyApi";
import type { JourneyItemType, TransportMode } from "@/modules/journey/types/journey.types";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type JourneyItemInsert = Database["public"]["Tables"]["journey_items"]["Insert"];
type JourneyItemUpdate = Database["public"]["Tables"]["journey_items"]["Update"];
type FlightRow = Database["public"]["Tables"]["flights"]["Row"];
type ScheduleItemRow = Database["public"]["Tables"]["schedule_items"]["Row"];
type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];

function inferScheduleType(scheduleItem: ScheduleItemRow): JourneyItemType {
  const title = `${scheduleItem.title} ${scheduleItem.description || ""} ${scheduleItem.location || ""}`.toLowerCase();

  if (title.includes("check-in") || title.includes("hotel")) {
    return "stay";
  }

  if (title.includes("transfer") || title.includes("airport") || title.includes("bus") || title.includes("shuttle")) {
    return "transfer";
  }

  if (title.includes("note")) {
    return "note";
  }

  return "activity";
}

function inferTransportMode(content: string): TransportMode | null {
  const normalized = content.toLowerCase();

  if (normalized.includes("plane") || normalized.includes("flight")) {
    return "plane";
  }

  if (normalized.includes("bus") || normalized.includes("coach") || normalized.includes("shuttle")) {
    return "bus";
  }

  if (normalized.includes("walk")) {
    return "walk";
  }

  if (normalized.includes("car") || normalized.includes("transfer") || normalized.includes("chauffeur")) {
    return "car";
  }

  return null;
}

async function fetchComposerSources() {
  const [{ data: flights, error: flightsError }, { data: scheduleItems, error: scheduleError }, { data: locations, error: locationError }, { data: contacts, error: contactError }] =
    await Promise.all([
      supabaseClient.from("flights").select("*").order("departure_time", { ascending: true }),
      supabaseClient.from("schedule_items").select("*").order("day_number", { ascending: true }).order("sort_order", { ascending: true }),
      supabaseClient.from("locations").select("*").order("name", { ascending: true }),
      supabaseClient.from("contacts").select("*").order("is_hotline", { ascending: false }).order("name", { ascending: true }),
    ]);

  if (flightsError) {
    throw flightsError;
  }

  if (scheduleError) {
    throw scheduleError;
  }

  if (locationError) {
    throw locationError;
  }

  if (contactError) {
    throw contactError;
  }

  return {
    flights: (flights as FlightRow[] | null) ?? [],
    scheduleItems: (scheduleItems as ScheduleItemRow[] | null) ?? [],
    locations: (locations as LocationRow[] | null) ?? [],
    contacts: (contacts as ContactRow[] | null) ?? [],
  };
}

export function useJourneyComposer() {
  const queryClient = useQueryClient();
  const draftQuery = useJourneyData("draft");
  const sourcesQuery = useQuery({
    queryKey: ["journey", "composer", "sources"],
    queryFn: fetchComposerSources,
  });

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: journeyKeys.payload("draft") }),
      queryClient.invalidateQueries({ queryKey: journeyKeys.payload("published") }),
      queryClient.invalidateQueries({ queryKey: ["journey", "composer", "sources"] }),
    ]);
  };

  const ensureDraftPayload = async () => {
    if (draftQuery.data?.version) {
      return draftQuery.data;
    }

    const { error } = await supabaseClient.rpc("bootstrap_journey_from_sources");
    if (error) {
      throw error;
    }

    return queryClient.fetchQuery({
      queryKey: journeyKeys.payload("draft"),
      queryFn: () => fetchJourneyPayload("draft"),
    });
  };

  const getLocationByAirportCode = (code: string | null | undefined) =>
    sourcesQuery.data?.locations.find((location) => location.airport_code === code) || null;

  const getLocationByName = (name: string | null | undefined) =>
    sourcesQuery.data?.locations.find((location) => location.name.toLowerCase() === (name || "").toLowerCase()) || null;

  const getNextSortOrder = (items: Array<{ trip_day: number | null; sort_order: number }>, tripDay: number | null) => {
    const current = items
      .filter((item) => item.trip_day === tripDay)
      .map((item) => item.sort_order)
      .sort((left, right) => right - left)[0];

    return (current ?? -1) + 1;
  };

  const createJourneyItem = async (values: JourneyItemInsert) => {
    await supabaseClient.from("journey_items").insert(values);
    await refresh();
  };

  const addFlightItem = async (flightId: string) => {
    const payload = await ensureDraftPayload();
    const flight = sourcesQuery.data?.flights.find((entry) => entry.id === flightId);
    if (!payload.version || !flight) {
      return;
    }

    const nextSortOrder = getNextSortOrder(
      (draftQuery.data?.items || []).map((item) => ({
        trip_day: item.tripDay,
        sort_order: item.sortOrder,
      })),
      flight.direction === "departure" ? 1 : Math.max(...(payload.items.map((item) => item.tripDay || 1) || [1])),
    );
    const fromLocation = getLocationByAirportCode(flight.origin_airport);
    const toLocation = getLocationByAirportCode(flight.destination_airport);
    const tripDay = flight.direction === "departure" ? 1 : Math.max(...payload.items.map((item) => item.tripDay || 1), 1);

    await createJourneyItem({
      journey_version_id: payload.version.id,
      trip_day: tripDay,
      sort_order: nextSortOrder,
      type: "flight",
      transport_mode: "plane",
      title: `Flight ${flight.code}`,
      subtitle: `${flight.origin_airport} → ${flight.destination_airport}`,
      starts_at: flight.departure_time,
      ends_at: flight.arrival_time,
      primary_location_id: toLocation?.id || null,
      from_location_id: fromLocation?.id || null,
      to_location_id: toLocation?.id || null,
      flight_id: flight.id,
      notes: flight.notes,
      metadata_json: {
        airline: flight.airline,
        departure_terminal: flight.departure_terminal,
        arrival_terminal: flight.arrival_terminal,
        departure_gate: flight.departure_gate,
        arrival_gate: flight.arrival_gate,
        baggage_info: flight.baggage_info,
        duration_minutes: flight.duration_minutes,
        seat_map_url: flight.seat_map_url,
        seat_number: flight.seat_number,
      },
    });
  };

  const addScheduleItem = async (scheduleItemId: string) => {
    const payload = await ensureDraftPayload();
    const scheduleItem = sourcesQuery.data?.scheduleItems.find((entry) => entry.id === scheduleItemId);
    if (!payload.version || !scheduleItem) {
      return;
    }

    const type = inferScheduleType(scheduleItem);
    const nextSortOrder = getNextSortOrder(
      (draftQuery.data?.items || []).map((item) => ({
        trip_day: item.tripDay,
        sort_order: item.sortOrder,
      })),
      scheduleItem.day_number,
    );
    const primaryLocation = getLocationByName(scheduleItem.location);

    await createJourneyItem({
      journey_version_id: payload.version.id,
      trip_day: scheduleItem.day_number,
      sort_order: nextSortOrder,
      type,
      transport_mode: inferTransportMode(`${scheduleItem.title} ${scheduleItem.description || ""}`),
      title: scheduleItem.title,
      subtitle: scheduleItem.time_range || scheduleItem.location,
      primary_location_id: primaryLocation?.id || null,
      schedule_item_id: scheduleItem.id,
      notes: scheduleItem.description,
      metadata_json: {
        time_block: scheduleItem.time_block,
        time_range: scheduleItem.time_range,
        description: scheduleItem.description,
        richText: isRichTextDocument(scheduleItem.description_rich_text)
          ? {
              description: scheduleItem.description_rich_text,
            }
          : {},
      },
    });
  };

  const addManualItem = async (type: JourneyItemType) => {
    const payload = await ensureDraftPayload();
    if (!payload.version) {
      return;
    }

    const tripDay = payload.items[0]?.tripDay || 1;
    const nextSortOrder = getNextSortOrder(
      (draftQuery.data?.items || []).map((item) => ({
        trip_day: item.tripDay,
        sort_order: item.sortOrder,
      })),
      tripDay,
    );

    await createJourneyItem({
      journey_version_id: payload.version.id,
      trip_day: tripDay,
      sort_order: nextSortOrder,
      type,
      transport_mode: type === "transfer" ? "car" : null,
      title: `Manual ${type}`,
      subtitle: "Compose this segment in the inspector",
      metadata_json: {},
    });
  };

  const updateItem = async (itemId: string, values: JourneyItemUpdate) => {
    await supabaseClient.from("journey_items").update(values).eq("id", itemId);
    await refresh();
  };

  const deleteItem = async (itemId: string) => {
    await supabaseClient.from("journey_items").delete().eq("id", itemId);
    await refresh();
  };

  const reorderItems = async (orderedItems: Array<{ id: string }>) => {
    for (let index = 0; index < orderedItems.length; index += 1) {
      const item = orderedItems[index];
      await supabaseClient.from("journey_items").update({ sort_order: index }).eq("id", item.id);
    }

    await refresh();
  };

  const publishJourney = async () => {
    const { error } = await supabaseClient.rpc("publish_journey_draft");
    if (error) {
      throw error;
    }

    await refresh();
  };

  return {
    draftQuery,
    sourcesQuery,
    isLoading: draftQuery.isLoading || sourcesQuery.isLoading,
    addFlightItem,
    addScheduleItem,
    addManualItem,
    updateItem,
    deleteItem,
    reorderItems,
    publishJourney,
    refresh,
  };
}
