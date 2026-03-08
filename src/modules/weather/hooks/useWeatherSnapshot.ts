import { useQuery } from "@tanstack/react-query";

import { LIJIANG_WEATHER_CONFIG } from "@/modules/home/lib/trip-config";
import { normalizeWeatherSnapshot } from "@/modules/weather/lib/weatherMapper";
import { supabaseClient } from "@/utility/supabase-client";

export function useWeatherSnapshot() {
  return useQuery({
    queryKey: ["weather", "snapshot", LIJIANG_WEATHER_CONFIG.locationLabel],
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabaseClient.functions.invoke("weather-snapshot", {
        body: LIJIANG_WEATHER_CONFIG
      });

      if (error) {
        throw error;
      }

      return normalizeWeatherSnapshot(data);
    }
  });
}
