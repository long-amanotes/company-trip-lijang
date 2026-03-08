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
      <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02]">
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Name</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Type</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Code</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">City</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Coordinates</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {locations.map((location) => (
              <tr key={location.id} className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-white">{location.name}</p>
                  <p className="text-[11px] text-slate-500">{location.address || "Address pending"}</p>
                </td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={location.type} variant={location.type === "airport" ? "info" : location.type === "hotel" ? "success" : "neutral"} />
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-300">{location.airport_code || "—"}</td>
                <td className="px-3 py-2.5 text-slate-400">{location.city || "—"}</td>
                <td className="px-3 py-2.5 text-slate-400">
                  {typeof location.latitude === "number" && typeof location.longitude === "number"
                    ? `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}`
                    : "Missing"}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(location)} className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(location.id)} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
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
