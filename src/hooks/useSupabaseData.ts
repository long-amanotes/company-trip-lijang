import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type FlightRow = Tables<"flights">;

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

export function useAnnouncements() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data as Tables<"announcements">[];
    },
  });
}

export function useLocationImages(location: string | null) {
  return useQuery({
    queryKey: ["location-images", location],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("location-images", {
        body: { location },
      });
      if (error) throw error;
      return (data as { images: string[] }).images;
    },
    enabled: !!location,
    staleTime: 60 * 60 * 1000,
  });
}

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
