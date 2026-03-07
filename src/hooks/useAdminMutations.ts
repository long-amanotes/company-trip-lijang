import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

// Generic CRUD hooks for admin operations

export function useFlightsMutation() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["flights"] });

  const create = useMutation({
    mutationFn: async (row: TablesInsert<"flights">) => {
      const { error } = await supabase.from("flights").insert(row);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Flight created"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...row }: TablesUpdate<"flights"> & { id: string }) => {
      const { error } = await supabase.from("flights").update(row).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Flight updated"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("flights").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Flight deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return { create, update, remove };
}

export function useScheduleMutation() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["schedule_items"] });

  const create = useMutation({
    mutationFn: async (row: TablesInsert<"schedule_items">) => {
      const { error } = await supabase.from("schedule_items").insert(row);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Schedule item created"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...row }: TablesUpdate<"schedule_items"> & { id: string }) => {
      const { error } = await supabase.from("schedule_items").update(row).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Schedule item updated"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("schedule_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Schedule item deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return { create, update, remove };
}

export function useContentMutation() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["content_blocks"] });

  const create = useMutation({
    mutationFn: async (row: TablesInsert<"content_blocks">) => {
      const { error } = await supabase.from("content_blocks").insert(row);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Content block created"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...row }: TablesUpdate<"content_blocks"> & { id: string }) => {
      const { error } = await supabase.from("content_blocks").update(row).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Content block updated"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("content_blocks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Content block deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return { create, update, remove };
}

export function useAnnouncementsMutation() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["announcements"] });

  const create = useMutation({
    mutationFn: async (row: TablesInsert<"announcements">) => {
      const { error } = await supabase.from("announcements").insert(row);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Announcement created"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...row }: TablesUpdate<"announcements"> & { id: string }) => {
      const { error } = await supabase.from("announcements").update(row).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Announcement updated"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Announcement deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return { create, update, remove };
}

export function useScheduleImagesMutation() {
  const qc = useQueryClient();

  const upload = useMutation({
    mutationFn: async ({ scheduleItemId, file }: { scheduleItemId: string; file: File }) => {
      const ext = file.name.split(".").pop();
      const path = `${scheduleItemId}/${crypto.randomUUID()}.${ext}`;
      
      const { error: uploadError } = await supabase.storage
        .from("schedule-images")
        .upload(path, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("schedule-images")
        .getPublicUrl(path);

      const { error: dbError } = await supabase
        .from("schedule_item_images")
        .insert({ schedule_item_id: scheduleItemId, image_url: publicUrl });
      if (dbError) throw dbError;
    },
    onSuccess: () => {
      toast.success("Image uploaded");
      qc.invalidateQueries({ queryKey: ["schedule_item_images"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async ({ id, imageUrl }: { id: string; imageUrl: string }) => {
      // Extract storage path from URL
      const urlParts = imageUrl.split("/schedule-images/");
      if (urlParts.length > 1) {
        const storagePath = decodeURIComponent(urlParts[1]);
        await supabase.storage.from("schedule-images").remove([storagePath]);
      }
      const { error } = await supabase.from("schedule_item_images").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Image deleted");
      qc.invalidateQueries({ queryKey: ["schedule_item_images"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return { upload, remove };
}
