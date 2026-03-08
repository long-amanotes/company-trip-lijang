import { MapPinned, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { LocationFormDrawer } from "@/modules/admin/logistics/locations/LocationFormDrawer";
import { LocationsTable } from "@/modules/admin/logistics/locations/LocationsTable";
import { useLocations } from "@/modules/admin/logistics/locations/hooks/useLocations";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import type { Database } from "@/types/database";

type LocationRow = Database["public"]["Tables"]["locations"]["Row"];

export function LocationsPage() {
  const { locations, isLoading, createLocation, updateLocation, deleteLocation } = useLocations();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<LocationRow | null>(null);

  const filteredLocations = useMemo(() => {
    let next = locations;
    if (search) {
      const query = search.toLowerCase();
      next = next.filter((location) =>
        [location.name, location.short_label, location.airport_code, location.city, location.country]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query)),
      );
    }

    if (filters.type) {
      next = next.filter((location) => location.type === filters.type);
    }

    return next;
  }, [filters.type, locations, search]);

  if (isLoading) {
    return <AdminLoadingState variant="table" />;
  }

  return (
    <div>
      <AdminPageHeader
        title="Locations"
        description="Normalized map points used by Journey, transfers, activities, and hotel stays."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingLocation(null);
              setDrawerOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Location
          </button>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search locations..."
        filters={[
          {
            key: "type",
            label: "Type",
            options: [
              { label: "Airport", value: "airport" },
              { label: "Hotel", value: "hotel" },
              { label: "Attraction", value: "attraction" },
              { label: "Pickup", value: "pickup" },
              { label: "Other", value: "other" },
            ],
          },
        ]}
        activeFilters={filters}
        onFilterChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
      />

      {filteredLocations.length === 0 ? (
        <AdminEmptyState icon={MapPinned} title="No locations found" description="Create normalized map points so Journey routes and pins can stay consistent." action={{ label: "Add Location", onClick: () => setDrawerOpen(true) }} />
      ) : (
        <LocationsTable
          locations={filteredLocations}
          onEdit={(location) => {
            setEditingLocation(location);
            setDrawerOpen(true);
          }}
          onDelete={deleteLocation}
        />
      )}

      <LocationFormDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingLocation(null);
        }}
        location={editingLocation}
        onCreate={createLocation}
        onUpdate={updateLocation}
      />
    </div>
  );
}
