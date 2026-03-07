import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@shared/supabase";
import { useAuth } from "@/modules/auth/hooks/use-auth";

export function usePageTracking() {
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    supabase
      .from("page_views")
      .insert({ user_id: user.id, page_path: location.pathname })
      .then(({ error }) => {
        if (error) console.warn("[tracking] page_views insert failed:", error.message);
      });
  }, [location.pathname, user]);
}
