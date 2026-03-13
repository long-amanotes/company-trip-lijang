import type { ReactNode } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";

interface AdminModalWorkspaceProps {
  children: ReactNode;
  description?: string;
  footerActions?: ReactNode;
  headerActions?: ReactNode;
  onClose: () => void;
  open: boolean;
  title: string;
  toolbar?: ReactNode;
}

export function AdminModalWorkspace({
  children,
  description,
  footerActions,
  headerActions,
  onClose,
  open,
  title,
  toolbar,
}: AdminModalWorkspaceProps) {
  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="workspace"
      variant="edit"
      contentClassName="p-0"
      headerActions={headerActions}
      footerActions={footerActions}
    >
      {toolbar && <div className="border-b border-border/70 px-5 py-4">{toolbar}</div>}
      <div className="space-y-4 p-5 md:p-6">{children}</div>
    </AdminDrawer>
  );
}
