import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export function useScheduleItemImages(itemId: string | null) {
  return useQuery({
    queryKey: ["schedule_item_images", itemId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("schedule_item_images")
        .select("*")
        .eq("schedule_item_id", itemId!)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as Tables<"schedule_item_images">[];
    },
    enabled: !!itemId,
  });
}
