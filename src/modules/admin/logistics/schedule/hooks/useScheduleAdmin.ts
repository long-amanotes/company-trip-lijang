import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type ScheduleItem = Database["public"]["Tables"]["schedule_items"]["Row"];
type ScheduleImage = Database["public"]["Tables"]["schedule_item_images"]["Row"];

export interface ScheduleItemWithImages extends ScheduleItem {
  images: ScheduleImage[];
}

export function useScheduleAdmin() {
  const [items, setItems] = useState<ScheduleItemWithImages[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(1);
  const [dayCounts, setDayCounts] = useState<Record<number, number>>({});

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: scheduleItems } = await supabaseClient
        .from("schedule_items")
        .select("*")
        .order("sort_order", { ascending: true });

      const { data: images } = await supabaseClient
        .from("schedule_item_images")
        .select("*")
        .order("sort_order", { ascending: true });

      const imageMap = new Map<string, ScheduleImage[]>();
      for (const img of images || []) {
        const arr = imageMap.get(img.schedule_item_id) || [];
        arr.push(img);
        imageMap.set(img.schedule_item_id, arr);
      }

      const withImages: ScheduleItemWithImages[] = (scheduleItems || []).map(item => ({
        ...item,
        images: imageMap.get(item.id) || [],
      }));

      setItems(withImages);

      const counts: Record<number, number> = {};
      for (const item of withImages) {
        counts[item.day_number] = (counts[item.day_number] || 0) + 1;
      }
      setDayCounts(counts);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const dayItems = items.filter(i => i.day_number === selectedDay).sort((a, b) => a.sort_order - b.sort_order);

  const createItem = useCallback(async (values: Database["public"]["Tables"]["schedule_items"]["Insert"]) => {
    await supabaseClient.from("schedule_items").insert(values);
    await fetchItems();
  }, [fetchItems]);

  const updateItem = useCallback(async (id: string, values: Database["public"]["Tables"]["schedule_items"]["Update"]) => {
    await supabaseClient.from("schedule_items").update(values).eq("id", id);
    await fetchItems();
  }, [fetchItems]);

  const deleteItem = useCallback(async (id: string) => {
    await supabaseClient.from("schedule_item_images").delete().eq("schedule_item_id", id);
    await supabaseClient.from("schedule_items").delete().eq("id", id);
    await fetchItems();
  }, [fetchItems]);

  const reorder = useCallback(async (reorderedItems: ScheduleItemWithImages[]) => {
    const updates = reorderedItems.map((item, index) => ({
      id: item.id,
      sort_order: index,
    }));
    for (const { id, sort_order } of updates) {
      await supabaseClient.from("schedule_items").update({ sort_order }).eq("id", id);
    }
    await fetchItems();
  }, [fetchItems]);

  const uploadImage = useCallback(async (itemId: string, file: File) => {
    const ext = file.name.split(".").pop();
    const path = `${itemId}/${Date.now()}.${ext}`;
    const { error } = await supabaseClient.storage.from("schedule-images").upload(path, file);
    if (error) throw error;
    const { data: urlData } = supabaseClient.storage.from("schedule-images").getPublicUrl(path);
    await supabaseClient.from("schedule_item_images").insert({
      schedule_item_id: itemId,
      image_url: urlData.publicUrl,
      source_type: "admin",
    });
    await fetchItems();
  }, [fetchItems]);

  const deleteImage = useCallback(async (imageId: string, imageUrl: string) => {
    const match = imageUrl.match(/schedule-images\/(.+)$/);
    if (match) {
      await supabaseClient.storage.from("schedule-images").remove([match[1]]);
    }
    await supabaseClient.from("schedule_item_images").delete().eq("id", imageId);
    await fetchItems();
  }, [fetchItems]);

  return {
    items, dayItems, isLoading, selectedDay, setSelectedDay, dayCounts,
    createItem, updateItem, deleteItem, reorder, uploadImage, deleteImage,
  };
}
