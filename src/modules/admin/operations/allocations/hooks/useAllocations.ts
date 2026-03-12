import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";

interface Flight {
  id: string;
  code: string;
  direction: "departure" | "return";
  origin_airport: string;
  destination_airport: string;
}

export interface AllocationRow {
  id: string;
  user_id: string;
  display_name: string | null;
  email: string;
  avatar_url: string | null;
  trip_essentials_markdown: string | null;
  allocation_id: string | null;
  outbound_flight_id: string | null;
  return_flight_id: string | null;
  bus_number: string | null;
  hotel_room_number: string | null;
}

export function useAllocations() {
  const [rows, setRows] = useState<AllocationRow[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [editedRows, setEditedRows] = useState<Record<string, Partial<AllocationRow>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      type PublicProfileRecord = {
        profile_id: string;
        display_name: string | null;
        avatar_url: string | null;
        trip_essentials_markdown: string | null;
      };
      type PrivateProfileRecord = {
        id: string;
        email: string;
      };
      type AllocationRecord = {
        id: string; user_id: string;
        outbound_flight_id: string | null; return_flight_id: string | null;
        bus_number: string | null; hotel_room_number: string | null;
      };
      type FlightRecord = { id: string; code: string; direction: "departure" | "return"; origin_airport: string; destination_airport: string };

      const [{ data: publicProfilesRaw }, { data: privateProfilesRaw }, { data: allocationsRaw }, { data: flightDataRaw }] = await Promise.all([
        supabaseClient.from("profile_public_details").select("profile_id, display_name, avatar_url, trip_essentials_markdown"),
        supabaseClient.from("profiles").select("id, email"),
        supabaseClient.from("user_allocations").select("*"),
        supabaseClient.from("flights").select("id, code, direction, origin_airport, destination_airport"),
      ]);

      const publicProfiles = publicProfilesRaw as PublicProfileRecord[] | null;
      const privateProfiles = privateProfilesRaw as PrivateProfileRecord[] | null;
      const allocations = allocationsRaw as AllocationRecord[] | null;
      const flightData = flightDataRaw as FlightRecord[] | null;

      const allocMap = new Map(allocations?.map(a => [a.user_id, a]) || []);
      const emailMap = new Map(
        (privateProfiles || []).map((profile) => [profile.id, profile.email])
      );

      const mapped: AllocationRow[] = (publicProfiles || []).map(p => {
        const alloc = allocMap.get(p.profile_id);
        return {
          id: p.profile_id,
          user_id: p.profile_id,
          display_name: p.display_name,
          email: emailMap.get(p.profile_id) || "",
          avatar_url: p.avatar_url,
          trip_essentials_markdown: p.trip_essentials_markdown,
          allocation_id: alloc?.id || null,
          outbound_flight_id: alloc?.outbound_flight_id || null,
          return_flight_id: alloc?.return_flight_id || null,
          bus_number: alloc?.bus_number || null,
          hotel_room_number: alloc?.hotel_room_number || null,
        };
      });

      setRows(mapped);
      setFlights((flightData || []) as Flight[]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateRow = useCallback((id: string, field: string, value: unknown) => {
    setEditedRows(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  }, []);

  const saveAll = useCallback(async () => {
    setIsSaving(true);
    try {
      const allocationFields = ["outbound_flight_id", "return_flight_id", "bus_number", "hotel_room_number"] as const;
      const entries = Object.entries(editedRows);
      for (const [userId, changes] of entries) {
        const existing = rows.find(r => r.id === userId);
        const hasAllocationChange = allocationFields.some((field) => Object.prototype.hasOwnProperty.call(changes, field));
        const hasTripEssentialsChange = Object.prototype.hasOwnProperty.call(changes, "trip_essentials_markdown");

        if (hasAllocationChange) {
          const upsertData = {
            user_id: userId,
            outbound_flight_id: changes.outbound_flight_id ?? existing?.outbound_flight_id ?? null,
            return_flight_id: changes.return_flight_id ?? existing?.return_flight_id ?? null,
            bus_number: changes.bus_number ?? existing?.bus_number ?? null,
            hotel_room_number: changes.hotel_room_number ?? existing?.hotel_room_number ?? null,
          };
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabaseClient.from("user_allocations") as any).upsert(upsertData, { onConflict: "user_id" });
        }

        if (hasTripEssentialsChange) {
          await supabaseClient
            .from("profile_public_details")
            .upsert({
              profile_id: userId,
              display_name: existing?.display_name ?? null,
              avatar_url: existing?.avatar_url ?? null,
              trip_essentials_markdown: (changes.trip_essentials_markdown as string | null | undefined) ?? null
            }, { onConflict: "profile_id" });
        }
      }
      setEditedRows({});
      await fetchData();
    } finally {
      setIsSaving(false);
    }
  }, [editedRows, rows, fetchData]);

  const bulkUpdate = useCallback((userIds: Set<string>, field: string, value: string | null) => {
    setEditedRows(prev => {
      const next = { ...prev };
      for (const id of userIds) {
        next[id] = { ...next[id], [field]: value };
      }
      return next;
    });
  }, []);

  const outboundFlights = flights.filter(f => f.direction === "departure");
  const returnFlights = flights.filter(f => f.direction === "return");

  const assignedCount = rows.filter(r => {
    const edited = editedRows[r.id];
    const ob = edited?.outbound_flight_id ?? r.outbound_flight_id;
    const ret = edited?.return_flight_id ?? r.return_flight_id;
    return ob && ret;
  }).length;

  return {
    rows,
    flights,
    outboundFlights,
    returnFlights,
    editedRows,
    isLoading,
    isSaving,
    isDirty: Object.keys(editedRows).length > 0,
    assignedCount,
    unassignedCount: rows.length - assignedCount,
    updateRow,
    saveAll,
    bulkUpdate,
  };
}
