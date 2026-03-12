import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Shield, Plus } from "lucide-react";

import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { useAdmins } from "./hooks/useAdmins";
import { AdminsTable } from "./AdminsTable";
import { AddAdminDrawer } from "./AddAdminDrawer";

export function AdminsPage() {
  const { t } = useTranslation("admin");
  const { admins, pendingAdmins, isLoading, addAdmin, addAdminByEmail, removeAdmin, removePendingAdmin } = useAdmins();
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);

  const adminEmails = [
    ...admins.map((a) => a.email.toLowerCase()),
    ...pendingAdmins.map((p) => p.email),
  ];

  if (isLoading) return <AdminLoadingState variant="table" />;

  return (
    <div>
      <AdminPageHeader
        title={t("admins.title")}
        description={t("admins.description")}
        actions={
          <button
            type="button"
            onClick={() => setAddDrawerOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("admins.addAdmin")}
          </button>
        }
      />

      {admins.length === 0 && pendingAdmins.length === 0 ? (
        <AdminEmptyState
          icon={Shield}
          title={t("admins.emptyTitle")}
          description={t("admins.emptyDescription")}
          action={{
            label: t("admins.addAdmin"),
            onClick: () => setAddDrawerOpen(true),
          }}
        />
      ) : (
        <AdminsTable
          admins={admins}
          pendingAdmins={pendingAdmins}
          onRemove={removeAdmin}
          onRemovePending={removePendingAdmin}
        />
      )}

      <AddAdminDrawer
        open={addDrawerOpen}
        onClose={() => setAddDrawerOpen(false)}
        adminUserIds={admins.map((a) => a.user_id)}
        adminEmails={adminEmails}
        onAdd={addAdmin}
        onAddByEmail={addAdminByEmail}
      />
    </div>
  );
}
