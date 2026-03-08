import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import type { Database } from "@/types/database";

type Flight = Database["public"]["Tables"]["flights"]["Row"];

interface FlightsTableProps {
  flights: Flight[];
  onEdit: (flight: Flight) => void;
  onDelete: (id: string) => void;
}

function formatDateTime(dt: string) {
  return new Date(dt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function FlightsTable({ flights, onEdit, onDelete }: FlightsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02]">
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Code</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Airline</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Direction</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">From</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">To</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Departure</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Arrival</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {flights.map(flight => (
              <tr key={flight.id} className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]">
                <td className="px-3 py-2.5 font-medium text-white">{flight.code}</td>
                <td className="px-3 py-2.5 text-slate-400">{flight.airline || "—"}</td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={flight.direction === "departure" ? "Outbound" : "Return"} variant={flight.direction === "departure" ? "info" : "success"} />
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-300">{flight.origin_airport}</td>
                <td className="px-3 py-2.5 font-mono text-slate-300">{flight.destination_airport}</td>
                <td className="px-3 py-2.5 text-slate-400">{formatDateTime(flight.departure_time)}</td>
                <td className="px-3 py-2.5 text-slate-400">{formatDateTime(flight.arrival_time)}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(flight)} className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(flight.id)} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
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
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { onDelete(deleteId); setDeleteId(null); } }}
        title="Delete Flight"
        description="This will permanently remove this flight. Users assigned to it will need reassignment."
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
}
