import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type Flight = Database["public"]["Tables"]["flights"]["Row"];

export function useFlights() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFlights = useCallback(async () => {
    setIsLoading(true);
    const { data } = await supabaseClient.from("flights").select("*").order("departure_time", { ascending: true });
    setFlights(data || []);
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchFlights(); }, [fetchFlights]);

  const createFlight = useCallback(async (values: Database["public"]["Tables"]["flights"]["Insert"]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabaseClient.from("flights") as any).insert(values);
    await fetchFlights();
  }, [fetchFlights]);

  const updateFlight = useCallback(async (id: string, values: Database["public"]["Tables"]["flights"]["Update"]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabaseClient.from("flights") as any).update(values).eq("id", id);
    await fetchFlights();
  }, [fetchFlights]);

  const deleteFlight = useCallback(async (id: string) => {
    await supabaseClient.from("flights").delete().eq("id", id);
    await fetchFlights();
  }, [fetchFlights]);

  return { flights, isLoading, createFlight, updateFlight, deleteFlight, refetch: fetchFlights };
}
