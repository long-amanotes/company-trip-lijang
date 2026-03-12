import { useState, useMemo, useEffect } from "react";
import { Users, CheckCircle, AlertTriangle, Save } from "lucide-react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminStatCard } from "@/modules/admin/shared/AdminStatCard";
import { AdminBulkActionBar } from "@/modules/admin/shared/AdminBulkActionBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import { AllocationsGrid } from "./AllocationsGrid";
import { useAllocations } from "./hooks/useAllocations";

export function AllocationsPage() {
  const {
    rows, outboundFlights, returnFlights, editedRows,
    isLoading, isSaving, isDirty, assignedCount, unassignedCount,
    updateRow, saveAll, bulkUpdate,
  } = useAllocations();
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    if (!search) return rows;
    const q = search.toLowerCase();
    return rows.filter(r =>
      r.display_name?.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
    );
  }, [rows, search]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return filteredRows.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredRows, page]);

  if (isLoading) return <AdminLoadingState variant="table" />;

  return (
    <div>
      <AdminPageHeader
        title="Allocations"
        description="Assign flights, buses, and hotel rooms"
        actions={
          isDirty ? (
            <button
              type="button"
              onClick={saveAll}
              disabled={isSaving}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? "Saving..." : "Save All Changes"}
            </button>
          ) : undefined
        }
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <AdminStatCard title="Total Employees" value={rows.length} icon={Users} />
          <AdminStatCard title="Fully Assigned" value={assignedCount} icon={CheckCircle} variant="success" />
          <AdminStatCard title="Unassigned" value={unassignedCount} icon={AlertTriangle} variant={unassignedCount > 0 ? "error" : "default"} />
        </div>
      </AdminPageHeader>

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by name or email..."
      />

      {filteredRows.length === 0 ? (
        <AdminEmptyState icon={Users} title="No employees found" />
      ) : (
        <>
          <AllocationsGrid
            rows={paginatedRows}
            outboundFlights={outboundFlights}
            returnFlights={returnFlights}
            editedRows={editedRows}
            onRowChange={updateRow}
            selectedRows={selectedRows}
            onSelectionChange={setSelectedRows}
          />
          <AdminPagination
            totalCount={filteredRows.length}
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <AdminBulkActionBar
        selectedCount={selectedRows.size}
        onClear={() => setSelectedRows(new Set())}
        actions={
          <>
            <select
              onChange={(e) => {
                if (e.target.value) bulkUpdate(selectedRows, "outbound_flight_id", e.target.value);
                e.target.value = "";
              }}
              className="h-7 rounded-md border border-border bg-accent/60 px-2 typography-label text-foreground/85 [&>option]:bg-background"
            >
              <option value="">Set Outbound...</option>
              {outboundFlights.map(f => (
                <option key={f.id} value={f.id}>{f.code} ({f.origin_airport}→{f.destination_airport})</option>
              ))}
            </select>
            <select
              onChange={(e) => {
                if (e.target.value) bulkUpdate(selectedRows, "return_flight_id", e.target.value);
                e.target.value = "";
              }}
              className="h-7 rounded-md border border-border bg-accent/60 px-2 typography-label text-foreground/85 [&>option]:bg-background"
            >
              <option value="">Set Return...</option>
              {returnFlights.map(f => (
                <option key={f.id} value={f.id}>{f.code} ({f.origin_airport}→{f.destination_airport})</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                for (const field of ["outbound_flight_id", "return_flight_id", "bus_number", "hotel_room_number"]) {
                  bulkUpdate(selectedRows, field, null);
                }
              }}
              className="rounded-md bg-red-600/20 px-2.5 py-1 typography-label font-medium text-red-400 hover:bg-red-600/30"
            >
              Clear Fields
            </button>
          </>
        }
      />
    </div>
  );
}
