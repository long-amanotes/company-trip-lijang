import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";

export function AnnouncementsPage() {
  return (
    <div>
      <AdminPageHeader title="Announcements" description="Client-facing updates" />
      <p className="text-sm text-slate-500">Loading announcements...</p>
    </div>
  );
}
