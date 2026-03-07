import { useQuery } from "@tanstack/react-query";
import { supabase } from "@shared/supabase";
import { useAuth } from "@/modules/auth/hooks/use-auth";

export function useAdminRole() {
  const { user } = useAuth();

  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ["admin_role", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
      return !!data;
    },
  });

  return { isAdmin: isAdmin ?? false, isLoading };
}
