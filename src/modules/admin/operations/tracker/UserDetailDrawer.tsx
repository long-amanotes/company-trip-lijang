import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import type { TrackedUser } from "./hooks/useUserTracker";

interface UserDetailDrawerProps {
  user: TrackedUser | null;
  onClose: () => void;
}

export function UserDetailDrawer({ user, onClose }: UserDetailDrawerProps) {
  if (!user) return null;

  return (
    <AdminDrawer open={!!user} onClose={onClose} title="User Details">
      <div className="space-y-6">
        {/* Identity */}
        <div className="flex items-center gap-3">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" className="h-12 w-12 rounded-full object-cover" />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-lg font-bold text-white">
              {(user.display_name || user.email).slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-medium text-white">{user.display_name || "Unknown"}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
            <AdminStatusBadge status={user.role} variant={user.role === "admin" ? "info" : "neutral"} />
          </div>
        </div>

        {/* Document Submissions */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Document Submissions</h4>
          <div className="space-y-2 rounded-lg border border-white/[0.06] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Passport</span>
              <AdminStatusBadge status={user.passport_status || "missing"} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Visa</span>
              <AdminStatusBadge status={user.visa_status || "missing"} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Allergy Form</span>
              <AdminStatusBadge status={user.allergy_status || "missing"} />
            </div>
          </div>
        </div>

        {/* Activity Summary */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Activity Summary</h4>
          <div className="space-y-2 rounded-lg border border-white/[0.06] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Login Sessions</span>
              <span className="text-xs font-medium text-white">{user.login_count}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Page Views</span>
              <span className="text-xs font-medium text-white">{user.page_views}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Last Active</span>
              <span className="text-xs text-slate-300">{user.last_active ? new Date(user.last_active).toLocaleString() : "Never"}</span>
            </div>
          </div>
        </div>
      </div>
    </AdminDrawer>
  );
}
