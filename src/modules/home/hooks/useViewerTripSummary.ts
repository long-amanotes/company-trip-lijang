import { useGetIdentity } from "@refinedev/core";
import { useQuery } from "@tanstack/react-query";

import type { ProfileFlight } from "@/modules/profile/types/profile.types";
import type { AppIdentity } from "@/types/app";
import type { Database } from "@/types/database";
import { supabaseClient } from "@/utility/supabase-client";

type FlightRow = Database["public"]["Tables"]["flights"]["Row"];

type ViewerTripSummary = {
  busNumber: string | null;
  hotelRoomNumber: string | null;
  outboundFlight: ProfileFlight | null;
  profileId: string;
  returnFlight: ProfileFlight | null;
  updatedAt: string | null;
};

function toFlightSummary(flight: FlightRow | null | undefined): ProfileFlight | null {
  if (!flight) {
    return null;
  }

  return {
    id: flight.id,
    code: flight.code,
    direction: flight.direction,
    origin_airport: flight.origin_airport,
    destination_airport: flight.destination_airport,
    airline: flight.airline,
    departure_time: flight.departure_time,
    arrival_time: flight.arrival_time,
    notes: flight.notes
  };
}

export function useViewerTripSummary() {
  const { data: identity } = useGetIdentity<AppIdentity>();

  return useQuery({
    queryKey: ["home", "viewer-trip-summary", identity?.id],
    enabled: Boolean(identity?.id),
    queryFn: async (): Promise<ViewerTripSummary | null> => {
      if (!identity?.id) {
        return null;
      }

      // Supabase relation typings in this repo do not include these aliased flight joins yet.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const allocationsTable = supabaseClient.from("user_allocations") as any;
      const { data, error } = await allocationsTable
        .select(
          `
          updated_at,
          bus_number,
          hotel_room_number,
          outbound_flight:flights!user_allocations_outbound_flight_id_fkey (
            id,
            code,
            direction,
            origin_airport,
            destination_airport,
            airline,
            departure_time,
            arrival_time,
            notes
          ),
          return_flight:flights!user_allocations_return_flight_id_fkey (
            id,
            code,
            direction,
            origin_airport,
            destination_airport,
            airline,
            departure_time,
            arrival_time,
            notes
          )
        `
        )
        .eq("user_id", identity.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return {
        busNumber: data?.bus_number ?? null,
        hotelRoomNumber: data?.hotel_room_number ?? null,
        outboundFlight: toFlightSummary(data?.outbound_flight),
        profileId: identity.id,
        returnFlight: toFlightSummary(data?.return_flight),
        updatedAt: data?.updated_at ?? null
      };
    }
  });
}
