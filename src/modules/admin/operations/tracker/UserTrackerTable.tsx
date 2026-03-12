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
    <div className="overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-border/70 bg-card/60">
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">User</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Email</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground text-center">Logins</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground text-center">Views</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Passport</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Visa</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Allergy</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Last Active</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              onClick={() => onRowClick(user)}
              className="cursor-pointer border-b border-border/60 transition-colors hover:bg-card/70"
            >
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/70 typography-label font-semibold text-foreground">
                      {(user.display_name || user.email).slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium text-foreground/90">{user.display_name || "—"}</span>
                </div>
              </td>
              <td className="px-3 py-2.5 text-muted-foreground">{user.email}</td>
              <td className="px-3 py-2.5 text-center text-foreground/85">{user.login_count}</td>
              <td className="px-3 py-2.5 text-center text-foreground/85">{user.page_views}</td>
              <td className="px-3 py-2.5"><AdminStatusBadge status={user.passport_status || "missing"} /></td>
              <td className="px-3 py-2.5"><AdminStatusBadge status={user.visa_status || "missing"} /></td>
              <td className="px-3 py-2.5"><AdminStatusBadge status={user.allergy_status || "missing"} /></td>
              <td className="px-3 py-2.5 text-muted-foreground">{formatRelativeTime(user.last_active)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
