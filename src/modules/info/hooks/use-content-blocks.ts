import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export function useContentBlocks(section?: string) {
  return useQuery({
    queryKey: ["content_blocks", section],
    queryFn: async () => {
      let q = supabase.from("content_blocks").select("*").order("sort_order", { ascending: true });
      if (section) q = q.eq("section", section);
      const { data, error } = await q;
      if (error) throw error;
      return data as Tables<"content_blocks">[];
    },
  });
}
