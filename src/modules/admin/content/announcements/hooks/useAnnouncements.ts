import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type Announcement = Database["public"]["Tables"]["announcements"]["Row"];

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnnouncements = useCallback(async () => {
    setIsLoading(true);
    const { data } = await supabaseClient.from("announcements").select("*").order("created_at", { ascending: false });
    setAnnouncements(data || []);
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const createAnnouncement = useCallback(async (values: Database["public"]["Tables"]["announcements"]["Insert"]) => {
    await supabaseClient.from("announcements").insert(values);
    await fetchAnnouncements();
  }, [fetchAnnouncements]);

  const updateAnnouncement = useCallback(async (id: string, values: Database["public"]["Tables"]["announcements"]["Update"]) => {
    await supabaseClient.from("announcements").update(values).eq("id", id);
    await fetchAnnouncements();
  }, [fetchAnnouncements]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    await supabaseClient.from("announcements").delete().eq("id", id);
    await fetchAnnouncements();
  }, [fetchAnnouncements]);

  const togglePin = useCallback(async (id: string, isPinned: boolean) => {
    await supabaseClient.from("announcements").update({ is_pinned: !isPinned }).eq("id", id);
    await fetchAnnouncements();
  }, [fetchAnnouncements]);

  return { announcements, isLoading, createAnnouncement, updateAnnouncement, deleteAnnouncement, togglePin };
}
