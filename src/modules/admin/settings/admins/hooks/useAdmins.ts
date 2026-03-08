import { useCallback, useEffect, useState } from "react";

import { supabaseClient } from "@/utility/supabase-client";

export type AdminRow = {
  id: string;
  user_id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  role: "admin";
  created_at: string;
};

export type ProfileOption = {
  id: string;
  email: string;
  display_name: string | null;
};

export function useAdmins() {
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdmins = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: rolesData, error: rolesError } = await supabaseClient
        .from("user_roles")
        .select("user_id, role, created_at")
        .eq("role", "admin")
        .order("created_at", { ascending: false });

      if (rolesError) throw rolesError;
      if (!rolesData?.length) {
        setAdmins([]);
        return;
      }

      const userIds = rolesData.map((r) => r.user_id);
      const { data: profilesData, error: profilesError } = await supabaseClient
        .from("profiles")
        .select("id, email, display_name, avatar_url")
        .in("id", userIds);

      if (profilesError) throw profilesError;

      const profileMap = new Map(
        (profilesData ?? []).map((p) => [p.id, { email: p.email, display_name: p.display_name, avatar_url: p.avatar_url }])
      );

      const list: AdminRow[] = rolesData.map((r) => {
        const p = profileMap.get(r.user_id);
        return {
          id: r.user_id,
          user_id: r.user_id,
          email: p?.email ?? "",
          display_name: p?.display_name ?? null,
          avatar_url: p?.avatar_url ?? null,
          role: "admin",
          created_at: r.created_at,
        };
      });
      setAdmins(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAdmins();
  }, [fetchAdmins]);

  const addAdmin = useCallback(
    async (userId: string) => {
      await supabaseClient.from("user_roles").upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id" });
      await fetchAdmins();
    },
    [fetchAdmins]
  );

  const removeAdmin = useCallback(
    async (userId: string) => {
      await supabaseClient.from("user_roles").update({ role: "user" }).eq("user_id", userId);
      await fetchAdmins();
    },
    [fetchAdmins]
  );

  return { admins, isLoading, addAdmin, removeAdmin, refetch: fetchAdmins };
}
