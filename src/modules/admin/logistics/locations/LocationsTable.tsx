import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";

import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import type { Database } from "@/types/database";

type LocationRow = Database["public"]["Tables"]["locations"]["Row"];

interface LocationsTableProps {
  locations: LocationRow[];
  onEdit: (location: LocationRow) => void;
  onDelete: (id: string) => void;
}

export function LocationsTable({ locations, onEdit, onDelete }: LocationsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border/70">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 bg-card/60">
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Name</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Type</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Code</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">City</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Coordinates</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {locations.map((location) => (
              <tr key={location.id} className="border-b border-border/60 transition-colors hover:bg-card/70">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-foreground">{location.name}</p>
                  <p className="typography-metadata text-muted-foreground">{location.address || "Address pending"}</p>
                </td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={location.type} variant={location.type === "airport" ? "info" : location.type === "hotel" ? "success" : "neutral"} />
                </td>
                <td className="px-3 py-2.5 font-mono text-foreground/85">{location.airport_code || "—"}</td>
                <td className="px-3 py-2.5 text-muted-foreground">{location.city || "—"}</td>
                <td className="px-3 py-2.5 text-muted-foreground">
                  {typeof location.latitude === "number" && typeof location.longitude === "number"
                    ? `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}`
                    : "Missing"}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(location)} className="rounded p-1 text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(location.id)} className="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteId)}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            onDelete(deleteId);
            setDeleteId(null);
          }
        }}
        title="Delete Location"
        description="This removes the normalized map point. Journey items referencing it will lose their map binding until remapped."
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
}
