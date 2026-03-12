import type { ReactNode } from "react";

import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { cn } from "@/lib/utils";

interface AdminEditorWorkspaceProps {
  actions?: ReactNode;
  centerPanel: ReactNode;
  description?: string;
  leftPanel?: ReactNode;
  leftWidth?: string;
  rightPanel?: ReactNode;
  rightWidth?: string;
  title: string;
  toolbar?: ReactNode;
}

export function AdminEditorWorkspace({
  actions,
  centerPanel,
  description,
  leftPanel,
  leftWidth = "xl:w-[320px]",
  rightPanel,
  rightWidth = "2xl:w-[360px]",
  title,
  toolbar,
}: AdminEditorWorkspaceProps) {
  const hasLeft = Boolean(leftPanel);
  const hasRight = Boolean(rightPanel);

  return (
    <div className="space-y-5">
      <AdminPageHeader title={title} description={description} actions={actions} />
      <section className="admin-editor-workspace">
        {toolbar && <div className="admin-editor-workspace__toolbar">{toolbar}</div>}
        <div className="grid gap-0 xl:grid-cols-[auto_minmax(0,1fr)] 2xl:grid-cols-[auto_minmax(0,1fr)_auto]">
          {hasLeft && (
            <aside className={cn("admin-editor-workspace__panel admin-editor-workspace__panel--left", leftWidth)}>
              {leftPanel}
            </aside>
          )}
          <div
            className={cn(
              "admin-editor-workspace__panel admin-editor-workspace__panel--center",
              !hasLeft && !hasRight && "rounded-[1.8rem]",
            )}
          >
            {centerPanel}
          </div>
          {hasRight && (
            <aside className={cn("admin-editor-workspace__panel admin-editor-workspace__panel--right", rightWidth)}>
              {rightPanel}
            </aside>
          )}
        </div>
      </section>
    </div>
  );
}
