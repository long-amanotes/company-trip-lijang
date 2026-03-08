import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";

export function ContentLibraryPage() {
  return (
    <div>
      <AdminPageHeader title="Content Library" description="Handbook content management" />
      <p className="text-sm text-slate-500">Loading content library...</p>
    </div>
  );
}
