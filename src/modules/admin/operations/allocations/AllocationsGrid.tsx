import { cn } from "@/lib/utils";
import type { AllocationRow } from "./hooks/useAllocations";

interface Flight {
  id: string;
  code: string;
  origin_airport: string;
  destination_airport: string;
}

interface AllocationsGridProps {
  rows: AllocationRow[];
  outboundFlights: Flight[];
  returnFlights: Flight[];
  editedRows: Record<string, Partial<AllocationRow>>;
  onRowChange: (id: string, field: string, value: unknown) => void;
  selectedRows: Set<string>;
  onSelectionChange: (selected: Set<string>) => void;
}

export function AllocationsGrid({
  rows, outboundFlights, returnFlights,
  editedRows, onRowChange, selectedRows, onSelectionChange,
}: AllocationsGridProps) {
  const allSelected = rows.length > 0 && rows.every(r => selectedRows.has(r.id));

  const toggleAll = () => {
    if (allSelected) onSelectionChange(new Set());
    else onSelectionChange(new Set(rows.map(r => r.id)));
  };

  const toggleRow = (id: string) => {
    const next = new Set(selectedRows);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  const getValue = (row: AllocationRow, field: keyof AllocationRow) => {
    const edited = editedRows[row.id];
    if (edited && field in edited) return edited[field as keyof typeof edited];
    return row[field];
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-white/[0.06] bg-white/[0.02]">
            <th className="w-10 px-3 py-2.5">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded border-white/20 bg-transparent" />
            </th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Employee</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 w-52">Outbound Flight</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 w-52">Return Flight</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 w-28">Bus #</th>
            <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 w-28">Hotel Room</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const isDirty = !!editedRows[row.id];
            return (
              <tr
                key={row.id}
                className={cn(
                  "border-b border-white/[0.04] transition-colors",
                  isDirty && "border-l-2 border-l-amber-500/60 bg-amber-500/[0.03]",
                  selectedRows.has(row.id) && "bg-white/[0.04]",
                )}
              >
                <td className="px-3 py-2">
                  <input type="checkbox" checked={selectedRows.has(row.id)} onChange={() => toggleRow(row.id)} className="rounded border-white/20 bg-transparent" />
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    {row.avatar_url ? (
                      <img src={row.avatar_url} alt="" referrerPolicy="no-referrer" className="h-6 w-6 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/[0.06] text-[9px] font-semibold text-white">
                        {(row.display_name || row.email).slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-medium text-slate-200">{row.display_name || row.email}</span>
                  </div>
                </td>
                <td className="px-3 py-1.5">
                  <select
                    value={(getValue(row, "outbound_flight_id") as string) || ""}
                    onChange={(e) => onRowChange(row.id, "outbound_flight_id", e.target.value || null)}
                    className="h-7 w-full rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[11px] text-slate-300 outline-none focus:border-white/15 [&>option]:bg-slate-900"
                  >
                    <option value="">—</option>
                    {outboundFlights.map(f => (
                      <option key={f.id} value={f.id}>{f.code} ({f.origin_airport}→{f.destination_airport})</option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-1.5">
                  <select
                    value={(getValue(row, "return_flight_id") as string) || ""}
                    onChange={(e) => onRowChange(row.id, "return_flight_id", e.target.value || null)}
                    className="h-7 w-full rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[11px] text-slate-300 outline-none focus:border-white/15 [&>option]:bg-slate-900"
                  >
                    <option value="">—</option>
                    {returnFlights.map(f => (
                      <option key={f.id} value={f.id}>{f.code} ({f.origin_airport}→{f.destination_airport})</option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="text"
                    value={(getValue(row, "bus_number") as string) || ""}
                    onChange={(e) => onRowChange(row.id, "bus_number", e.target.value || null)}
                    placeholder="—"
                    className="h-7 w-full rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[11px] text-slate-300 outline-none placeholder:text-slate-600 focus:border-white/15"
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="text"
                    value={(getValue(row, "hotel_room_number") as string) || ""}
                    onChange={(e) => onRowChange(row.id, "hotel_room_number", e.target.value || null)}
                    placeholder="—"
                    className="h-7 w-full rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[11px] text-slate-300 outline-none placeholder:text-slate-600 focus:border-white/15"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
