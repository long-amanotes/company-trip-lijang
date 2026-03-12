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
  onEditTripEssentials: (row: AllocationRow) => void;
  selectedRows: Set<string>;
  onSelectionChange: (selected: Set<string>) => void;
}

export function AllocationsGrid({
  rows, outboundFlights, returnFlights,
  editedRows, onRowChange, onEditTripEssentials, selectedRows, onSelectionChange,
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
    <div className="overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-border/70 bg-card/60">
            <th className="w-10 px-3 py-2.5">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded border-border bg-transparent" />
            </th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Employee</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground w-52">Outbound Flight</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground w-52">Return Flight</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground w-28">Bus #</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground w-28">Hotel Room</th>
            <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground w-72">Trip Essentials</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const isDirty = !!editedRows[row.id];
            return (
              <tr
                key={row.id}
                className={cn(
                  "border-b border-border/60 transition-colors",
                  isDirty && "border-l-2 border-l-amber-500/60 bg-amber-500/[0.03]",
                  selectedRows.has(row.id) && "bg-card/80",
                )}
              >
                <td className="px-3 py-2">
                  <input type="checkbox" checked={selectedRows.has(row.id)} onChange={() => toggleRow(row.id)} className="rounded border-border bg-transparent" />
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    {row.avatar_url ? (
                      <img src={row.avatar_url} alt="" referrerPolicy="no-referrer" className="h-6 w-6 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/70 text-[0.625rem] font-semibold text-foreground">
                        {(row.display_name || row.email).slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-medium text-foreground/90">{row.display_name || row.email}</span>
                  </div>
                </td>
                <td className="px-3 py-1.5">
                  <select
                    value={(getValue(row, "outbound_flight_id") as string) || ""}
                    onChange={(e) => onRowChange(row.id, "outbound_flight_id", e.target.value || null)}
                    className="h-7 w-full rounded-md border border-border/70 bg-card/70 px-2 typography-metadata text-foreground/85 outline-none focus:border-border [&>option]:bg-background"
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
                    className="h-7 w-full rounded-md border border-border/70 bg-card/70 px-2 typography-metadata text-foreground/85 outline-none focus:border-border [&>option]:bg-background"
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
                    className="h-7 w-full rounded-md border border-border/70 bg-card/70 px-2 typography-metadata text-foreground/85 outline-none placeholder:text-muted-foreground/80 focus:border-border"
                  />
                </td>
                <td className="px-3 py-1.5">
                  <input
                    type="text"
                    value={(getValue(row, "hotel_room_number") as string) || ""}
                    onChange={(e) => onRowChange(row.id, "hotel_room_number", e.target.value || null)}
                    placeholder="—"
                    className="h-7 w-full rounded-md border border-border/70 bg-card/70 px-2 typography-metadata text-foreground/85 outline-none placeholder:text-muted-foreground/80 focus:border-border"
                  />
                </td>
                <td className="px-3 py-2.5 align-top">
                  <div className="space-y-2">
                    <p className="line-clamp-2 text-xs leading-5 text-foreground/85">
                      {((getValue(row, "trip_essentials_markdown") as string | null) ?? "").trim() || "No public essentials yet."}
                    </p>
                    <button
                      type="button"
                      onClick={() => onEditTripEssentials(row)}
                      className="rounded-md border border-border/70 bg-card/70 px-2.5 py-1 typography-label font-medium text-foreground/85 hover:bg-accent/60"
                    >
                      Edit Markdown
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
