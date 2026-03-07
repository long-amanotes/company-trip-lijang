import { useQuery } from "@tanstack/react-query";
import { supabase } from "@shared/supabase";
import { formatDateTime } from "@shared/utils/format";

function useTrackerData() {
  return useQuery({
    queryKey: ["tracker"],
    queryFn: async () => {
      const [submissionsRes, pageViewsRes, uniqueLoginsRes] = await Promise.all([
        supabase
          .from("user_submissions")
          .select("*, profiles:user_id(display_name, email)")
          .order("updated_at", { ascending: false }),
        supabase
          .from("page_views")
          .select("*, profiles:user_id(display_name, email)")
          .order("viewed_at", { ascending: false })
          .limit(200),
        supabase
          .from("page_views")
          .select("user_id"),
      ]);

      const uniqueLogins = new Set((uniqueLoginsRes.data ?? []).map((r) => r.user_id)).size;

      return {
        submissions: submissionsRes.data ?? [],
        pageViews: pageViewsRes.data ?? [],
        uniqueLogins,
      };
    },
  });
}

const TrackerPage = () => {
  const { data, isLoading, error } = useTrackerData();

  if (isLoading) return <div className="p-8 text-muted-foreground">Loading tracker data...</div>;
  if (error) return <div className="p-8 text-destructive">Failed to load tracker data.</div>;

  return (
    <div className="space-y-8 max-w-6xl mx-auto p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Tracker Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time employee engagement and submission status</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Unique Logins</p>
          <p className="text-3xl font-bold text-foreground mt-1">{data?.uniqueLogins}</p>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Submissions</p>
          <p className="text-3xl font-bold text-foreground mt-1">{data?.submissions.length}</p>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Page Views</p>
          <p className="text-3xl font-bold text-foreground mt-1">{data?.pageViews.length}</p>
        </div>
      </div>

      {/* Submission Status Table */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Employee Submissions</h2>
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Passport</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Visa</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Dietary Notes</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.submissions.map((s: any) => (
                <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {s.profiles?.display_name || s.profiles?.email || s.user_id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${s.passport_status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {s.passport_status ? "Ready" : "Not ready"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${s.visa_status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {s.visa_status ? "Obtained" : "Pending"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{s.dietary_notes || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDateTime(s.updated_at)}</td>
                </tr>
              ))}
              {data?.submissions.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No submissions yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Page Views Table */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Recent Page Views</h2>
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Page</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Viewed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.pageViews.map((v: any) => (
                <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {v.profiles?.display_name || v.profiles?.email || v.user_id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{v.page_path}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDateTime(v.viewed_at)}</td>
                </tr>
              ))}
              {data?.pageViews.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">No page views yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default TrackerPage;
