import { useState, useMemo, useEffect } from "react";
import { Users, UserCheck, FileCheck, AlertTriangle } from "lucide-react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminStatCard } from "@/modules/admin/shared/AdminStatCard";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import { UserTrackerTable } from "./UserTrackerTable";
import { UserDetailDrawer } from "./UserDetailDrawer";
import { useUserTracker, type TrackedUser } from "./hooks/useUserTracker";
import { hasCompletedDocuments } from "./lib/tracker-metrics";

export function UserTrackerPage() {
  const { users, stats, isLoading } = useUserTracker();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedUser, setSelectedUser] = useState<TrackedUser | null>(null);
  const [page, setPage] = useState(1);

  const filteredUsers = useMemo(() => {
    let result = users;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(u =>
        u.display_name?.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (filters.status === "missing") {
      result = result.filter(u =>
        !hasCompletedDocuments(u.passport_status, u.visa_status, u.allergy_status)
      );
    }
    if (filters.status === "complete") {
      result = result.filter(u =>
        hasCompletedDocuments(u.passport_status, u.visa_status, u.allergy_status)
      );
    }
    if (filters.activity === "inactive") {
      result = result.filter(u => u.login_count === 0);
    }
    if (filters.activity === "active") {
      result = result.filter(u => u.login_count > 0);
    }
    return result;
  }, [users, search, filters]);

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return filteredUsers.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredUsers, page]);

  if (isLoading) return <AdminLoadingState variant="table" />;

  return (
    <div>
      <AdminPageHeader title="User Tracker" description="Employee tracking and compliance status">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminStatCard title="Total Users" value={stats.totalUsers} icon={Users} />
          <AdminStatCard title="Logged In" value={stats.loggedInUsers} icon={UserCheck} variant="success" />
          <AdminStatCard title="Docs Complete" value={stats.completeSubmissions} icon={FileCheck} variant="success" />
          <AdminStatCard title="Missing Docs" value={stats.missingDocs} icon={AlertTriangle} variant="error" />
        </div>
      </AdminPageHeader>

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by name or email..."
        filters={[
          { key: "status", label: "Doc Status", options: [{ label: "Complete", value: "complete" }, { label: "Missing", value: "missing" }] },
          { key: "activity", label: "Activity", options: [{ label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }] },
        ]}
        activeFilters={filters}
        onFilterChange={(key, value) => setFilters(prev => ({ ...prev, [key]: value }))}
      />

      {filteredUsers.length === 0 ? (
        <AdminEmptyState icon={Users} title="No users found" description="Try adjusting your search or filters" />
      ) : (
        <>
          <UserTrackerTable users={paginatedUsers} onRowClick={setSelectedUser} />
          <AdminPagination
            totalCount={filteredUsers.length}
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <UserDetailDrawer user={selectedUser} onClose={() => setSelectedUser(null)} />
    </div>
  );
}
