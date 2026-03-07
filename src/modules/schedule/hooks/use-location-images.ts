import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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
