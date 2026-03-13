import { Users, UserCheck, FileCheck, AlertTriangle, MessageCircle, ClipboardList, Bell, Calendar, Shield, ScrollText } from "lucide-react";
import { useNavigate } from "react-router";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminStatCard } from "@/modules/admin/shared/AdminStatCard";
import { AdminAlertCard } from "@/modules/admin/shared/AdminAlertCard";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { UserAvatar } from "@/components/common/user-avatar";
import { useOverviewStats } from "./hooks/useOverviewStats";

const alertIcons: Record<string, typeof AlertTriangle> = {
  "Missing Passport": Shield,
  "Missing Visa": Shield,
  "Missing Allergy Form": Shield,
  "No Outbound Flight": AlertTriangle,
  "No Return Flight": AlertTriangle,
  "No Hotel Room": AlertTriangle,
  "No Bus Assignment": AlertTriangle,
};

export function OverviewPage() {
  const { stats, alerts, recentActivity, isLoading } = useOverviewStats();
  const navigate = useNavigate();

  if (isLoading) return <AdminLoadingState variant="cards" />;

  const quickActions = [
    { label: "Assign Allocations", icon: ClipboardList, href: "/admin/operations/allocations" },
    { label: "Create Announcement", icon: Bell, href: "/admin/content/announcements" },
    { label: "Add Schedule Item", icon: Calendar, href: "/admin/logistics/schedule" },
    { label: "Edit Handbook", icon: ScrollText, href: "/admin/content/library" },
    { label: "Moderate Q&A", icon: MessageCircle, href: "/admin/community/questions" },
  ];

  const activeAlerts = alerts.filter(a => a.count > 0);

  return (
    <div>
      <AdminPageHeader title="Overview" description="System status at a glance" />

      {/* Stat Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <AdminStatCard title="Total Employees" value={stats.totalEmployees} icon={Users} href="/admin/operations/tracker" />
        <AdminStatCard title="Users Logged In" value={stats.usersLoggedIn} icon={UserCheck} variant="success" />
        <AdminStatCard title="Docs Complete" value={stats.completeSubmissions} icon={FileCheck} variant="success" href="/admin/operations/tracker" />
        <AdminStatCard title="Missing Allocations" value={stats.missingAllocations} icon={AlertTriangle} variant={stats.missingAllocations > 0 ? "error" : "default"} href="/admin/operations/allocations" />
        <AdminStatCard title="Open Moderation" value={stats.openModeration} icon={MessageCircle} href="/admin/community/questions" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Alerts */}
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Alerts & Exceptions</h3>
          {activeAlerts.length === 0 ? (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] p-4 text-center">
              <p className="text-xs text-emerald-400">All clear — no exceptions found</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {activeAlerts.map(alert => (
                <AdminAlertCard
                  key={alert.title}
                  title={alert.title}
                  count={alert.count}
                  severity={alert.severity}
                  href={alert.href}
                  icon={alertIcons[alert.title] || AlertTriangle}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions + Recent Activity */}
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map(action => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => navigate(action.href)}
                  className="flex items-center gap-2.5 rounded-lg border border-border/70 bg-card/60 p-3 text-left transition-colors hover:bg-accent/60"
                >
                  <action.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground/85">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent Activity</h3>
            {recentActivity.length === 0 ? (
              <p className="text-xs text-muted-foreground/80">No recent activity</p>
            ) : (
              <div className="space-y-1">
                {recentActivity.map((act, i) => {
                  const name = act.display_name || "Unknown";
                  return (
                    <div key={i} className="flex items-center gap-2.5 rounded-md bg-card/60 px-3 py-2">
                      <UserAvatar
                        avatarUrl={act.avatar_url}
                        name={name}
                        fallbackSeed={act.user_id ?? undefined}
                        className="h-5 w-5 flex-shrink-0 text-[0.625rem]"
                      />
                      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground/85">{name}</span>
                      <span className="truncate text-xs text-muted-foreground" title={act.page_path}>{act.page_path}</span>
                      <span className="flex-shrink-0 typography-label text-muted-foreground/80">{new Date(act.viewed_at).toLocaleTimeString()}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
