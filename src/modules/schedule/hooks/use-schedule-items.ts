import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export function useScheduleItems() {
  return useQuery({
    queryKey: ["schedule_items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("schedule_items")
        .select("*")
        .order("day_number", { ascending: true })
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as Tables<"schedule_items">[];
    },
  });
}
