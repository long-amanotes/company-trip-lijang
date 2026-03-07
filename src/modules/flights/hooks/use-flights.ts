import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { FlightRow } from "@/modules/flights/types";

export function useFlights() {
  return useQuery({
    queryKey: ["flights"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("flights")
        .select("*")
        .order("direction", { ascending: true })
        .order("leg_order", { ascending: true });
      if (error) throw error;
      return data as FlightRow[];
    },
  });
}
