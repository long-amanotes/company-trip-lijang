import { useQuery } from "@tanstack/react-query";

import { fetchJourneyPayload, fetchLocationFallbackImages } from "@/modules/journey/lib/journeyApi";

export const journeyKeys = {
  payload: (mode: "draft" | "published") => ["journey", mode] as const,
  fallbackImages: (location: string | null) => ["journey", "fallback-images", location] as const,
};

export function useJourneyData(mode: "draft" | "published" = "published") {
  return useQuery({
    queryKey: journeyKeys.payload(mode),
    queryFn: () => fetchJourneyPayload(mode),
  });
}

export function useJourneyFallbackImages(location: string | null, enabled = true) {
  return useQuery({
    queryKey: journeyKeys.fallbackImages(location),
    queryFn: () => fetchLocationFallbackImages(location || ""),
    enabled: enabled && Boolean(location),
    staleTime: 1000 * 60 * 60,
  });
}
