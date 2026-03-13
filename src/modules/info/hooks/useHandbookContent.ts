import { useQuery } from "@tanstack/react-query";

import {
  getHandbookSlideUrl,
  getRenderableHandbookBlocks,
  HANDBOOK_RESOURCE_LINKS,
  toGoogleSlidesEmbedUrl
} from "@/modules/info/lib/handbook";
import type { Database } from "@/types/database";
import { supabaseClient } from "@/utility/supabase-client";

type ContentBlockRow = Database["public"]["Tables"]["content_blocks"]["Row"];

export const handbookKeys = {
  content: ["content-blocks", "handbook"] as const
};

export function useHandbookContent() {
  return useQuery({
    queryKey: handbookKeys.content,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabaseClient
        .from("content_blocks")
        .select("*")
        .eq("is_published", true)
        .order("sort_order");

      if (error) {
        throw error;
      }

      const blocks = (data ?? []) as ContentBlockRow[];
      const slideUrl = getHandbookSlideUrl(blocks);

      return {
        blocks: getRenderableHandbookBlocks(blocks),
        resources: HANDBOOK_RESOURCE_LINKS,
        slideEmbedUrl: toGoogleSlidesEmbedUrl(slideUrl),
        slideUrl
      };
    }
  });
}
