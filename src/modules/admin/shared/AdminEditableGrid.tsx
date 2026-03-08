import { useCallback, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GridColumn<T> {
  key: string;
  header: string;
  width?: string;
  render: (row: T, onChange: (value: unknown) => void) => ReactNode;
  renderStatic?: (row: T) => ReactNode;
  editable?: boolean;
}

interface AdminEditableGridProps<T extends { id: string }> {
  columns: GridColumn<T>[];
  data: T[];
  editedRows: Record<string, Partial<T>>;
  onRowChange: (id: string, field: string, value: unknown) => void;
  selectedRows: Set<string>;
  onSelectionChange: (selected: Set<string>) => void;
}

export function AdminEditableGrid<T extends { id: string }>({
  columns,
  data,
  editedRows,
  onRowChange,
  selectedRows,
  onSelectionChange,
}: AdminEditableGridProps<T>) {
  const allSelected = data.length > 0 && data.every((r) => selectedRows.has(r.id));

  const toggleAll = useCallback(() => {
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(data.map((r) => r.id)));
    }
  }, [allSelected, data, onSelectionChange]);

  const toggleRow = useCallback(
    (id: string) => {
      const next = new Set(selectedRows);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      onSelectionChange(next);
    },
    [selectedRows, onSelectionChange]
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-white/[0.06] bg-white/[0.02]">
            <th className="w-10 px-3 py-2.5">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="rounded border-white/20 bg-transparent"
              />
            </th>
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn("px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500", col.width)}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const isDirty = !!editedRows[row.id];
            return (
              <tr
                key={row.id}
                className={cn(
                  "border-b border-white/[0.04] transition-colors",
                  isDirty && "border-l-2 border-l-amber-500/60 bg-amber-500/[0.03]",
                  selectedRows.has(row.id) && "bg-white/[0.04]"
                )}
              >
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={selectedRows.has(row.id)}
                    onChange={() => toggleRow(row.id)}
                    className="rounded border-white/20 bg-transparent"
                  />
                </td>
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-3 py-2", col.width)}>
                    {col.editable !== false
                      ? col.render(
                          { ...row, ...editedRows[row.id] } as T,
                          (value) => onRowChange(row.id, col.key, value)
                        )
                      : col.renderStatic
                        ? col.renderStatic(row)
                        : col.render(row, () => {})}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
