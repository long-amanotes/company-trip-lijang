import { Edit, Pin, Trash2 } from "lucide-react";
import { useState } from "react";

import { formatDate } from "@/lib/format";
import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import type { Database } from "@/types/database";

type AnnouncementRow = Database["public"]["Tables"]["announcements"]["Row"];

interface AnnouncementsTableProps {
  announcements: AnnouncementRow[];
  onEdit: (announcement: AnnouncementRow) => void;
  onTogglePin: (id: string, isPinned: boolean) => void;
  onDelete: (id: string) => void;
}

export function AnnouncementsTable({ announcements, onEdit, onTogglePin, onDelete }: AnnouncementsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02]">
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Title</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Severity</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Pinned</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Public</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Published</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Active / Expires</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {announcements.map((a) => (
              <tr key={a.id} className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-white">{a.title}</p>
                  {a.content && (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                      {a.content.length > 50 ? `${a.content.slice(0, 50)}…` : a.content}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge
                    status={a.severity}
                    variant={a.severity === "critical" ? "error" : a.severity === "warning" ? "warning" : "info"}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => onTogglePin(a.id, a.is_pinned)}
                    className={a.is_pinned ? "text-amber-400" : "text-slate-500 hover:text-amber-400"}
                    title={a.is_pinned ? "Unpin" : "Pin"}
                  >
                    <Pin className={`h-3.5 w-3.5 ${a.is_pinned ? "fill-current" : ""}`} />
                  </button>
                </td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={a.is_public ? "active" : "inactive"} variant={a.is_public ? "success" : "neutral"} />
                </td>
                <td className="px-3 py-2.5 text-slate-400">{formatDate(a.published_at)}</td>
                <td className="px-3 py-2.5 text-slate-400">
                  {formatDate(a.active_from) || "—"} / {formatDate(a.expires_at) || "—"}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(a)} className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(a.id)} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteId)}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            onDelete(deleteId);
            setDeleteId(null);
          }
        }}
        title="Delete announcement"
        description="This announcement will be removed. Users will no longer see it."
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
}
