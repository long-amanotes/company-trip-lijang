import { useCallback, useEffect, useState } from "react";

import { supabaseClient } from "@/utility/supabase-client";

export type ProfileOption = {
  id: string;
  email: string;
  display_name: string | null;
};

/**
 * Fetches profiles that are not already admins, for the "Add admin" dropdown.
 */
export function useProfileOptions(adminUserIds: string[], open: boolean) {
  const [options, setOptions] = useState<ProfileOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchOptions = useCallback(async () => {
    if (!open) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabaseClient
        .from("profiles")
        .select("id, email, display_name")
        .order("display_name", { ascending: true, nullsFirst: false })
        .order("email", { ascending: true });

      if (error) throw error;

      const list = (data ?? []).filter((p) => !adminUserIds.includes(p.id)).map((p) => ({ id: p.id, email: p.email, display_name: p.display_name }));
      setOptions(list);
    } finally {
      setIsLoading(false);
    }
  }, [adminUserIds.join(","), open]);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  return { options, isLoading };
}
