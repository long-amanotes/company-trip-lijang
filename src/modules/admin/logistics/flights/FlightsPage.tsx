import { useState, useMemo } from "react";
import { Plane, Plus } from "lucide-react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { FlightsTable } from "./FlightsTable";
import { FlightFormDrawer } from "./FlightFormDrawer";
import { useFlights } from "./hooks/useFlights";
import type { Database } from "@/types/database";

type Flight = Database["public"]["Tables"]["flights"]["Row"];

export function FlightsPage() {
  const { flights, isLoading, createFlight, updateFlight, deleteFlight } = useFlights();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null);

  const filteredFlights = useMemo(() => {
    let result = flights;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(f =>
        f.code.toLowerCase().includes(q) || f.airline?.toLowerCase().includes(q)
      );
    }
    if (filters.direction) {
      result = result.filter(f => f.direction === filters.direction);
    }
    return result;
  }, [flights, search, filters]);

  const handleEdit = (flight: Flight) => {
    setEditingFlight(flight);
    setDrawerOpen(true);
  };

  const handleCreate = () => {
    setEditingFlight(null);
    setDrawerOpen(true);
  };

  const handleClose = () => {
    setDrawerOpen(false);
    setEditingFlight(null);
  };

  if (isLoading) return <AdminLoadingState variant="table" />;

  return (
    <div>
      <AdminPageHeader
        title="Flights"
        description="Manage flight metadata"
        actions={
          <button
            type="button"
            onClick={handleCreate}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Flight
          </button>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search by code or airline..."
        filters={[
          { key: "direction", label: "Direction", options: [
            { label: "Outbound", value: "departure" },
            { label: "Return", value: "return" },
          ]},
        ]}
        activeFilters={filters}
        onFilterChange={(key, value) => setFilters(prev => ({ ...prev, [key]: value }))}
      />

      {filteredFlights.length === 0 ? (
        <AdminEmptyState icon={Plane} title="No flights found" action={{ label: "Add Flight", onClick: handleCreate }} />
      ) : (
        <FlightsTable flights={filteredFlights} onEdit={handleEdit} onDelete={deleteFlight} />
      )}

      <FlightFormDrawer
        open={drawerOpen}
        onClose={handleClose}
        flight={editingFlight}
        onCreate={createFlight}
        onUpdate={updateFlight}
      />
    </div>
  );
}
