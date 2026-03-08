import type { AccessControlProvider } from "@refinedev/core";
import { getDebugRole } from "@/providers/auth-provider";
import { supabaseClient } from "@/utility/supabase-client";

const adminResourcePrefixes = ["admin-"];

type RoleRecord = {
  role?: "user" | "admin";
};

export const accessControlProvider: AccessControlProvider = {
  can: async ({ resource }) => {
    const debugRole = getDebugRole();
    if (debugRole !== null) {
      if (!resource) return { can: true };
      const isAdminResource = adminResourcePrefixes.some((prefix) =>
        resource.startsWith(prefix)
      );
      return { can: isAdminResource ? debugRole === "admin" : true };
    }

    const { data } = await supabaseClient.auth.getUser();
    const userId = data.user?.id;

    if (!userId) {
      return {
        can: false
      };
    }

    if (!resource) {
      return {
        can: true
      };
    }

    const isAdminResource = adminResourcePrefixes.some((prefix) =>
      resource.startsWith(prefix)
    );

    if (!isAdminResource) {
      return {
        can: true
      };
    }

    const { data: roleRow } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    const role = (roleRow as RoleRecord | null)?.role;

    return {
      can: role === "admin"
    };
  }
};
