import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";

export interface OverviewStats {
  totalEmployees: number;
  usersLoggedIn: number;
  completeSubmissions: number;
  missingAllocations: number;
  openModeration: number;
}

export interface OverviewAlert {
  title: string;
  count: number;
  severity: "warning" | "error" | "info";
  href: string;
}

export function useOverviewStats() {
  const [stats, setStats] = useState<OverviewStats>({ totalEmployees: 0, usersLoggedIn: 0, completeSubmissions: 0, missingAllocations: 0, openModeration: 0 });
  const [alerts, setAlerts] = useState<OverviewAlert[]>([]);
  const [recentActivity, setRecentActivity] = useState<{
    page_path: string;
    viewed_at: string;
    display_name: string | null;
    avatar_url: string | null;
    user_id: string | null;
  }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        { data: profiles },
        { data: pageViews },
        { data: submissions },
        { data: allocations },
        { data: questions },
      ] = await Promise.all([
        supabaseClient.from("profiles").select("id"),
        supabaseClient
          .from("page_views")
          .select("user_id, page_path, viewed_at, metadata, profiles!page_views_user_id_fkey(display_name, avatar_url)"),
        supabaseClient.from("user_submissions").select("user_id, passport_status, visa_status, required_documents_status"),
        supabaseClient.from("user_allocations").select("user_id, outbound_flight_id, return_flight_id, bus_number, hotel_room_number"),
        supabaseClient.from("qa_questions").select("id, is_pinned"),
      ]);

      const filteredPageViews = (pageViews || []).filter((pageView) => {
        const metadata = typeof pageView.metadata === "object" && pageView.metadata !== null
          ? pageView.metadata as { source?: string | null }
          : null;
        return (metadata?.source ?? "posthog_mirror") === "posthog_mirror";
      });
      const totalEmployees = profiles?.length || 0;
      const usersLoggedIn = new Set(filteredPageViews.map(p => p.user_id).filter(Boolean)).size;

      // Submissions
      const subMap = new Map(submissions?.map(s => [s.user_id, s]) || []);
      let completeSubmissions = 0;
      let missingPassport = 0;
      let missingVisa = 0;
      let missingAllergy = 0;

      for (const id of profiles?.map(p => p.id) || []) {
        const sub = subMap.get(id);
        if (sub?.passport_status === "submitted" && sub?.visa_status === "submitted" && sub?.required_documents_status === "submitted") {
          completeSubmissions++;
        }
        if (!sub || sub.passport_status !== "submitted") missingPassport++;
        if (!sub || sub.visa_status !== "submitted") missingVisa++;
        if (!sub || sub.required_documents_status !== "submitted") missingAllergy++;
      }

      // Allocations
      const allocMap = new Map(allocations?.map(a => [a.user_id, a]) || []);
      let missingAllocations = 0;
      let noOutbound = 0;
      let noReturn = 0;
      let noHotel = 0;
      let noBus = 0;

      for (const id of profiles?.map(p => p.id) || []) {
        const alloc = allocMap.get(id);
        if (!alloc || !alloc.outbound_flight_id || !alloc.return_flight_id) missingAllocations++;
        if (!alloc?.outbound_flight_id) noOutbound++;
        if (!alloc?.return_flight_id) noReturn++;
        if (!alloc?.hotel_room_number) noHotel++;
        if (!alloc?.bus_number) noBus++;
      }

      const openModeration = questions?.filter(q => !q.is_pinned).length || 0;

      setStats({ totalEmployees, usersLoggedIn, completeSubmissions, missingAllocations, openModeration });

      setAlerts([
        { title: "Missing Passport", count: missingPassport, severity: "error", href: "/admin/operations/tracker" },
        { title: "Missing Visa", count: missingVisa, severity: "error", href: "/admin/operations/tracker" },
        { title: "Missing Allergy Form", count: missingAllergy, severity: "warning", href: "/admin/operations/tracker" },
        { title: "No Outbound Flight", count: noOutbound, severity: "error", href: "/admin/operations/allocations" },
        { title: "No Return Flight", count: noReturn, severity: "error", href: "/admin/operations/allocations" },
        { title: "No Hotel Room", count: noHotel, severity: "warning", href: "/admin/operations/allocations" },
        { title: "No Bus Assignment", count: noBus, severity: "warning", href: "/admin/operations/allocations" },
      ]);

      // Recent activity
      const sorted = filteredPageViews.sort((a, b) => new Date(b.viewed_at).getTime() - new Date(a.viewed_at).getTime());
      setRecentActivity(
        sorted.slice(0, 10).map(p => {
          const prof = p.profiles as { display_name: string | null; avatar_url: string | null } | null;
          return {
            page_path: p.page_path,
            viewed_at: p.viewed_at,
            display_name: prof?.display_name ?? null,
            avatar_url: prof?.avatar_url ?? null,
            user_id: p.user_id,
          };
        }),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  return { stats, alerts, recentActivity, isLoading };
}
