import { useCallback, useEffect, useState } from "react";

import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
type LocationInsert = Database["public"]["Tables"]["locations"]["Insert"];
type LocationUpdate = Database["public"]["Tables"]["locations"]["Update"];

export function useLocations() {
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLocations = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabaseClient.from("locations").select("*").order("name", { ascending: true });
      if (error) {
        throw error;
      }

      setLocations((data as LocationRow[] | null) ?? []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLocations();
  }, [fetchLocations]);

  const createLocation = useCallback(
    async (values: LocationInsert) => {
      await supabaseClient.from("locations").insert(values);
      await fetchLocations();
    },
    [fetchLocations],
  );

  const updateLocation = useCallback(
    async (id: string, values: LocationUpdate) => {
      await supabaseClient.from("locations").update(values).eq("id", id);
      await fetchLocations();
    },
    [fetchLocations],
  );

  const deleteLocation = useCallback(
    async (id: string) => {
      await supabaseClient.from("locations").delete().eq("id", id);
      await fetchLocations();
    },
    [fetchLocations],
  );

  return {
    locations,
    isLoading,
    createLocation,
    updateLocation,
    deleteLocation,
    refetch: fetchLocations,
  };
}
