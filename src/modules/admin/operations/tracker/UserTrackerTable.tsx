import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import type { TrackedUser } from "./hooks/useUserTracker";

interface UserTrackerTableProps {
  users: TrackedUser[];
  onRowClick: (user: TrackedUser) => void;
}

function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return "Never";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function UserTrackerTable({ users, onRowClick }: UserTrackerTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-white/[0.06] bg-white/[0.02]">
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">User</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Email</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 text-center">Logins</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 text-center">Views</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Passport</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Visa</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Allergy</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Last Active</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              onClick={() => onRowClick(user)}
              className="cursor-pointer border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]"
            >
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] text-[10px] font-semibold text-white">
                      {(user.display_name || user.email).slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium text-slate-200">{user.display_name || "—"}</span>
                </div>
              </td>
              <td className="px-3 py-2.5 text-slate-400">{user.email}</td>
              <td className="px-3 py-2.5 text-center text-slate-300">{user.login_count}</td>
              <td className="px-3 py-2.5 text-center text-slate-300">{user.page_views}</td>
              <td className="px-3 py-2.5"><AdminStatusBadge status={user.passport_status || "missing"} /></td>
              <td className="px-3 py-2.5"><AdminStatusBadge status={user.visa_status || "missing"} /></td>
              <td className="px-3 py-2.5"><AdminStatusBadge status={user.allergy_status || "missing"} /></td>
              <td className="px-3 py-2.5 text-slate-500">{formatRelativeTime(user.last_active)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
