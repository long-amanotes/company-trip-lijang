import { Bell, Plus } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

import { AnnouncementFormDrawer } from "@/modules/admin/content/announcements/AnnouncementFormDrawer";
import { AnnouncementsTable } from "@/modules/admin/content/announcements/AnnouncementsTable";
import { useAnnouncements } from "@/modules/admin/content/announcements/hooks/useAnnouncements";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import type { Database } from "@/types/database";

type AnnouncementRow = Database["public"]["Tables"]["announcements"]["Row"];

const SEVERITY_OPTIONS = [
  { label: "All severities", value: "" },
  { label: "Info", value: "info" },
  { label: "Warning", value: "warning" },
  { label: "Critical", value: "critical" },
];

export function AnnouncementsPage() {
  const { announcements, isLoading, createAnnouncement, updateAnnouncement, deleteAnnouncement, togglePin } = useAnnouncements();
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<AnnouncementRow | null>(null);
  const [page, setPage] = useState(1);

  const filteredAnnouncements = useMemo(() => {
    let result = announcements;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q),
      );
    }
    if (severityFilter) {
      result = result.filter((a) => a.severity === severityFilter);
    }
    return result;
  }, [announcements, search, severityFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, severityFilter]);

  const paginatedAnnouncements = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return filteredAnnouncements.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredAnnouncements, page]);

  if (isLoading) {
    return <AdminLoadingState variant="table" />;
  }

  return (
    <div>
      <AdminPageHeader
        title="Announcements"
        description="Client-facing updates shown on the dashboard and announcements page. Set severity, pin, and visibility."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingAnnouncement(null);
              setDrawerOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Create announcement
          </button>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search title or content..."
        filters={[{ key: "severity", label: "Severity", options: SEVERITY_OPTIONS }]}
        activeFilters={severityFilter ? { severity: severityFilter } : {}}
        onFilterChange={(key, value) => (key === "severity" ? setSeverityFilter(value) : undefined)}
      />

      {filteredAnnouncements.length === 0 ? (
        <AdminEmptyState
          icon={Bell}
          title="No announcements"
          description="Create announcements to show on the dashboard. You can set severity, pin important ones, and control visibility and date range."
          action={{ label: "Create announcement", onClick: () => setDrawerOpen(true) }}
        />
      ) : (
        <>
          <AnnouncementsTable
            announcements={paginatedAnnouncements}
            onEdit={(a) => {
              setEditingAnnouncement(a);
              setDrawerOpen(true);
            }}
            onTogglePin={togglePin}
            onDelete={deleteAnnouncement}
          />
          <AdminPagination
            totalCount={filteredAnnouncements.length}
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <AnnouncementFormDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingAnnouncement(null);
        }}
        announcement={editingAnnouncement}
        onCreate={createAnnouncement}
        onUpdate={updateAnnouncement}
      />
    </div>
  );
}
