import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShieldOff, XCircle } from "lucide-react";

import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import type { AdminRow, PendingAdminRow } from "./hooks/useAdmins";

interface AdminsTableProps {
  admins: AdminRow[];
  pendingAdmins: PendingAdminRow[];
  onRemove: (userId: string) => void;
  onRemovePending: (email: string) => void;
}

export function AdminsTable({ admins, pendingAdmins, onRemove, onRemovePending }: AdminsTableProps) {
  const { t } = useTranslation("admin");
  const [removeUserId, setRemoveUserId] = useState<string | null>(null);
  const [removePendingEmail, setRemovePendingEmail] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02]">
              <th className="px-4 py-3 font-medium text-slate-400">{t("admins.user")}</th>
              <th className="px-4 py-3 font-medium text-slate-400">{t("admins.email")}</th>
              <th className="px-4 py-3 font-medium text-slate-400">{t("admins.role")}</th>
              <th className="w-24 px-4 py-3 text-right font-medium text-slate-400">{t("admins.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr
                key={admin.user_id}
                className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {admin.avatar_url ? (
                      <img
                        src={admin.avatar_url}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
                        {(admin.display_name || admin.email).slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <span className="font-medium text-slate-200">{admin.display_name || "—"}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400">{admin.email}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                    Admin
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setRemoveUserId(admin.user_id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    title={t("admins.removeAdmin")}
                  >
                    <ShieldOff className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t("admins.removeAdmin")}</span>
                  </button>
                </td>
              </tr>
            ))}
            {pendingAdmins.map((pending) => (
              <tr
                key={pending.email}
                className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-3">
                  <div className="flex h-8 items-center">
                    <span className="text-slate-500">—</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400">{pending.email}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-400">
                    {t("admins.pending")}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setRemovePendingEmail(pending.email)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                    title={t("admins.cancelInvite")}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t("admins.cancelInvite")}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminConfirmDialog
        open={Boolean(removeUserId)}
        onCancel={() => setRemoveUserId(null)}
        onConfirm={() => {
          if (removeUserId) {
            onRemove(removeUserId);
            setRemoveUserId(null);
          }
        }}
        title={t("admins.removeConfirmTitle")}
        description={t("admins.removeConfirmDescription")}
        confirmLabel={t("admins.removeAdmin")}
        variant="danger"
      />

      <AdminConfirmDialog
        open={Boolean(removePendingEmail)}
        onCancel={() => setRemovePendingEmail(null)}
        onConfirm={() => {
          if (removePendingEmail) {
            onRemovePending(removePendingEmail);
            setRemovePendingEmail(null);
          }
        }}
        title={t("admins.cancelInviteTitle")}
        description={t("admins.cancelInviteDescription")}
        confirmLabel={t("admins.cancelInvite")}
        variant="danger"
      />
    </>
  );
}
