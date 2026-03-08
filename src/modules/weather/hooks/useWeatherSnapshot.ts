import { useQuery } from "@tanstack/react-query";

import type { TripWeatherStop } from "@/modules/home/lib/trip-config";
import { DEFAULT_TRIP_WEATHER_STOP } from "@/modules/home/lib/trip-config";
import { normalizeWeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { supabaseClient } from "@/utility/supabase-client";

export function useWeatherSnapshot(stop: TripWeatherStop = DEFAULT_TRIP_WEATHER_STOP) {
  return useQuery({
    queryKey: ["weather", "snapshot", stop.id],
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabaseClient.functions.invoke("weather-snapshot", {
        body: {
          latitude: stop.latitude,
          longitude: stop.longitude,
          locationLabel: stop.locationLabel
        }
      });

      if (error) {
        throw error;
      }

      return normalizeWeatherSnapshot(data);
    }
  });
}
