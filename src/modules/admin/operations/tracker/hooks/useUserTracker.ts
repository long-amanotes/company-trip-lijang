import { useEffect, useState } from "react";
import { supabaseClient } from "@/utility/supabase-client";
import {
  getMostRecentActivityTimestamp,
  hasCompletedDocuments,
  shouldCountTrackerPageView,
} from "@/modules/admin/operations/tracker/lib/tracker-metrics";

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
          { data: activeViews },
        ] = await Promise.all([
          supabaseClient.from("profiles").select("id, email, display_name, avatar_url"),
          supabaseClient.from("user_roles").select("user_id, role"),
          supabaseClient.from("user_submissions").select("user_id, passport_status, visa_status, required_documents_status"),
          supabaseClient.from("page_views").select("user_id, viewed_at, metadata"),
          supabaseClient.from("user_active_views").select("user_id, last_seen_at"),
        ]);

        if (!profiles) return;

        const roleMap = new Map((roles || []).map(r => [r.user_id, r.role]));
        const subMap = new Map((submissions || []).map(s => [s.user_id, s]));

        // Aggregate page views per user
        const pvByUser = new Map<string, { count: number; lastActive: string | null }>();
        const filteredPageViews = (pageViews || []).filter((pageView) =>
          shouldCountTrackerPageView(pageView.metadata)
        );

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

        const activeViewsByUser = new Map(
          (activeViews || [])
            .filter((activeView) => Boolean(activeView.user_id))
            .map((activeView) => [activeView.user_id, activeView.last_seen_at]),
        );

        const tracked: TrackedUser[] = profiles.map(p => {
          const sub = subMap.get(p.id);
          const pvData = pvByUser.get(p.id);
          const activeLastSeen = activeViewsByUser.get(p.id);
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
            last_active: getMostRecentActivityTimestamp(pvData?.lastActive, activeLastSeen),
          };
        });

        let completeCount = 0;
        let missingCount = 0;
        for (const u of tracked) {
          if (hasCompletedDocuments(u.passport_status, u.visa_status, u.allergy_status)) {
            completeCount++;
          } else {
            missingCount++;
          }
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
