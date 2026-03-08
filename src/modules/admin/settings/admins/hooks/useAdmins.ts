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

export type PendingAdminRow = {
  email: string;
  created_at: string;
};

export type ProfileOption = {
  id: string;
  email: string;
  display_name: string | null;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function useAdmins() {
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [pendingAdmins, setPendingAdmins] = useState<PendingAdminRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdmins = useCallback(async () => {
    setIsLoading(true);
    try {
      const [rolesRes, pendingRes] = await Promise.all([
        supabaseClient
          .from("user_roles")
          .select("user_id, role, created_at")
          .eq("role", "admin")
          .order("created_at", { ascending: false }),
        supabaseClient.from("pending_admin_emails").select("email, created_at").order("created_at", { ascending: false }),
      ]);

      if (rolesRes.error) throw rolesRes.error;
      const rolesData = rolesRes.data ?? [];

      if (pendingRes.error) throw pendingRes.error;
      setPendingAdmins((pendingRes.data ?? []) as PendingAdminRow[]);

      if (!rolesData.length) {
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

  const addAdminByEmail = useCallback(
    async (email: string) => {
      const normalized = normalizeEmail(email);
      if (!normalized) return;

      const { data: profile } = await supabaseClient
        .from("profiles")
        .select("id")
        .ilike("email", normalized)
        .maybeSingle();

      if (profile) {
        await supabaseClient.from("user_roles").upsert({ user_id: profile.id, role: "admin" }, { onConflict: "user_id" });
      } else {
        const { error } = await supabaseClient.from("pending_admin_emails").insert({ email: normalized });
        if (error) throw error;
      }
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

  const removePendingAdmin = useCallback(
    async (email: string) => {
      const normalized = normalizeEmail(email);
      if (!normalized) return;
      await supabaseClient.from("pending_admin_emails").delete().eq("email", normalized);
      await fetchAdmins();
    },
    [fetchAdmins]
  );

  return {
    admins,
    pendingAdmins,
    isLoading,
    addAdmin,
    addAdminByEmail,
    removeAdmin,
    removePendingAdmin,
    refetch: fetchAdmins,
  };
}
