import { useCallback, useEffect, useState } from "react";

import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];
type ContactInsert = Database["public"]["Tables"]["contacts"]["Insert"];
type ContactUpdate = Database["public"]["Tables"]["contacts"]["Update"];

export function useContacts() {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabaseClient.from("contacts").select("*").order("is_hotline", { ascending: false }).order("name", { ascending: true });
      if (error) {
        throw error;
      }

      setContacts((data as ContactRow[] | null) ?? []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchContacts();
  }, [fetchContacts]);

  const createContact = useCallback(
    async (values: ContactInsert) => {
      await supabaseClient.from("contacts").insert(values);
      await fetchContacts();
    },
    [fetchContacts],
  );

  const updateContact = useCallback(
    async (id: string, values: ContactUpdate) => {
      await supabaseClient.from("contacts").update(values).eq("id", id);
      await fetchContacts();
    },
    [fetchContacts],
  );

  const deleteContact = useCallback(
    async (id: string) => {
      await supabaseClient.from("contacts").delete().eq("id", id);
      await fetchContacts();
    },
    [fetchContacts],
  );

  return {
    contacts,
    isLoading,
    createContact,
    updateContact,
    deleteContact,
    refetch: fetchContacts,
  };
}
