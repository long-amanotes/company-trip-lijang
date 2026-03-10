import { useEffect, useState } from "react";
import { supabaseClient } from "@/utility/supabase-client";

export interface TrackedUser {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  role: string;
  passport_status: string | null;
  visa_status: string | null;
  allergy_status: string | null;
  login_count: number;
  page_views: number;
  last_active: string | null;
}

export interface TrackerStats {
  totalUsers: number;
  loggedInUsers: number;
  completeSubmissions: number;
  missingDocs: number;
}

export function useUserTracker() {
  const [users, setUsers] = useState<TrackedUser[]>([]);
  const [stats, setStats] = useState<TrackerStats>({ totalUsers: 0, loggedInUsers: 0, completeSubmissions: 0, missingDocs: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [
          { data: profiles },
          { data: roles },
          { data: submissions },
          { data: pageViews },
        ] = await Promise.all([
          supabaseClient.from("profiles").select("id, email, display_name, avatar_url"),
          supabaseClient.from("user_roles").select("user_id, role"),
          supabaseClient.from("user_submissions").select("user_id, passport_status, visa_status, required_documents_status"),
          supabaseClient.from("page_views").select("user_id, viewed_at, metadata"),
        ]);

        if (!profiles) return;

        const roleMap = new Map((roles || []).map(r => [r.user_id, r.role]));
        const subMap = new Map((submissions || []).map(s => [s.user_id, s]));

        // Aggregate page views per user
        const pvByUser = new Map<string, { count: number; lastActive: string | null }>();
        const filteredPageViews = (pageViews || []).filter((pageView) => {
          const metadata = typeof pageView.metadata === "object" && pageView.metadata !== null
            ? pageView.metadata as { source?: string | null }
            : null;
          return (metadata?.source ?? "posthog_mirror") === "posthog_mirror";
        });

        for (const pv of filteredPageViews) {
          if (!pv.user_id) continue;
          const existing = pvByUser.get(pv.user_id);
          if (existing) {
            existing.count++;
            if (!existing.lastActive || pv.viewed_at > existing.lastActive) existing.lastActive = pv.viewed_at;
          } else {
            pvByUser.set(pv.user_id, { count: 1, lastActive: pv.viewed_at });
          }
        }

        // Count distinct sessions (unique dates per user)
        const sessionsByUser = new Map<string, Set<string>>();
        for (const pv of filteredPageViews) {
          if (!pv.user_id) continue;
          const date = pv.viewed_at.split("T")[0];
          if (!sessionsByUser.has(pv.user_id)) sessionsByUser.set(pv.user_id, new Set());
          sessionsByUser.get(pv.user_id)!.add(date);
        }

        const tracked: TrackedUser[] = profiles.map(p => {
          const sub = subMap.get(p.id);
          const pvData = pvByUser.get(p.id);
          return {
            id: p.id,
            email: p.email,
            display_name: p.display_name,
            avatar_url: p.avatar_url,
            role: roleMap.get(p.id) || "user",
            passport_status: sub?.passport_status || "missing",
            visa_status: sub?.visa_status || "missing",
            allergy_status: sub?.required_documents_status || "missing",
            login_count: sessionsByUser.get(p.id)?.size || 0,
            page_views: pvData?.count || 0,
            last_active: pvData?.lastActive || null,
          };
        });

        let completeCount = 0;
        let missingCount = 0;
        for (const u of tracked) {
          const allSubmitted =
            u.passport_status === "submitted" &&
            u.visa_status === "submitted" &&
            u.allergy_status === "submitted";
          if (allSubmitted) completeCount++;
          else missingCount++;
        }

        setUsers(tracked);
        setStats({
          totalUsers: tracked.length,
          loggedInUsers: pvByUser.size,
          completeSubmissions: completeCount,
          missingDocs: missingCount,
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  return { users, stats, isLoading };
}
