import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type ContentBlock = Database["public"]["Tables"]["content_blocks"]["Row"];

export function useContentLibrary() {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBlocks = useCallback(async () => {
    setIsLoading(true);
    const { data } = await supabaseClient.from("content_blocks").select("*").order("sort_order");
    setBlocks(data || []);
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchBlocks(); }, [fetchBlocks]);

  const categories = [...new Set(blocks.map(b => (b as ContentBlock & { category?: string }).category || "general"))];

  const createBlock = useCallback(async (values: Database["public"]["Tables"]["content_blocks"]["Insert"]) => {
    await supabaseClient.from("content_blocks").insert(values);
    await fetchBlocks();
  }, [fetchBlocks]);

  const updateBlock = useCallback(async (id: string, values: Database["public"]["Tables"]["content_blocks"]["Update"]) => {
    await supabaseClient.from("content_blocks").update(values).eq("id", id);
    await fetchBlocks();
  }, [fetchBlocks]);

  const deleteBlock = useCallback(async (id: string) => {
    await supabaseClient.from("content_blocks").delete().eq("id", id);
    await fetchBlocks();
  }, [fetchBlocks]);

  return { blocks, categories, isLoading, createBlock, updateBlock, deleteBlock, refetch: fetchBlocks };
}
