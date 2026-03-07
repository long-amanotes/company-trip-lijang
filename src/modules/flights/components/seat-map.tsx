import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { X, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface SeatRow {
  id: string;
  seat_label: string;
  row_number: number;
  column_label: string;
  seat_type: string;
  is_available: boolean;
  is_disabled: boolean;
  price_tier: string;
}

function useSeatsByLayout(layoutId: string | null) {
  return useQuery({
    queryKey: ["seats", layoutId],
    queryFn: async () => {
      if (!layoutId) return [];
      const { data, error } = await supabase
        .from("seats")
        .select("*")
        .eq("layout_id", layoutId)
        .order("row_number", { ascending: true })
        .order("column_label", { ascending: true });
      if (error) throw error;
      return data as SeatRow[];
    },
    enabled: !!layoutId,
  });
}

const SEAT_COLORS: Record<string, { bg: string; border: string; label: string }> = {
  business: {
    bg: "bg-amber-100 dark:bg-amber-900/40",
    border: "border-amber-300 dark:border-amber-700",
    label: "Business",
  },
  premium: {
    bg: "bg-blue-100 dark:bg-blue-900/40",
    border: "border-blue-300 dark:border-blue-700",
    label: "Premium",
  },
  economy: {
    bg: "bg-secondary",
    border: "border-border",
    label: "Economy",
  },
};

interface SeatMapProps {
  layoutId: string;
  onClose: () => void;
}

export function SeatMap({ layoutId, onClose }: SeatMapProps) {
  const { data: seats, isLoading } = useSeatsByLayout(layoutId);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [hoveredSeat, setHoveredSeat] = useState<SeatRow | null>(null);

  // Group seats by row
  const rows = useMemo(() => {
    if (!seats) return [];
    const map = new Map<number, SeatRow[]>();
    seats.forEach(s => {
      if (!map.has(s.row_number)) map.set(s.row_number, []);
      map.get(s.row_number)!.push(s);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [seats]);

  // Get columns from first row
  const columns = rows.length > 0 ? rows[0][1].map(s => s.column_label) : [];
  const aisleAfter = Math.floor(columns.length / 2) - 1; // Aisle after C in A-F layout

  if (isLoading) {
    return (
      <div className="metronic-card p-6 animate-pulse space-y-3">
        <div className="h-6 bg-muted rounded w-32" />
        <div className="h-64 bg-muted rounded" />
      </div>
    );
  }

  return (
    <div className="metronic-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <h3 className="font-bold text-foreground text-sm">Select Seats</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Choose your preferred seat</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Fuselage visual */}
      <div className="relative px-4 pt-6 pb-2">
        {/* Nose */}
        <div className="mx-auto w-32 h-8 rounded-t-[60px] bg-muted/60 border border-b-0 border-border mb-0" />

        {/* Seat grid */}
        <div className="relative border border-border rounded-b-lg bg-card/50 p-3 max-h-[50vh] overflow-y-auto scroll-smooth">
          {/* Column headers */}
          <div className="flex items-center justify-center gap-1 mb-2 sticky top-0 bg-card/90 backdrop-blur-sm py-1 z-10">
            <div className="w-6" /> {/* row number spacer */}
            {columns.map((col, i) => (
              <div key={col} className={cn("w-8 text-center text-xs font-bold text-muted-foreground", i === aisleAfter && "mr-4")}>
                {col}
              </div>
            ))}
          </div>

          {/* Rows */}
          {rows.map(([rowNum, rowSeats]) => {
            return (
              <div key={rowNum} className="flex items-center justify-center gap-1 mb-1">
                <div className="w-6 text-xs text-muted-foreground text-right pr-1 font-mono">
                  {rowNum}
                </div>
                {rowSeats.map((seat, i) => {
                  const isSelected = selectedSeat === seat.id;
                  const colors = SEAT_COLORS[seat.seat_type] || SEAT_COLORS.economy;

                  return (
                    <button
                      key={seat.id}
                      disabled={!seat.is_available || seat.is_disabled}
                      onClick={() => setSelectedSeat(isSelected ? null : seat.id)}
                      onMouseEnter={() => setHoveredSeat(seat)}
                      onMouseLeave={() => setHoveredSeat(null)}
                      className={cn(
                        "w-8 h-7 rounded-md text-[10px] font-bold transition-all duration-200 border",
                        i === aisleAfter && "mr-4",
                        seat.is_disabled && "opacity-0 pointer-events-none",
                        !seat.is_available && !seat.is_disabled && "bg-muted/80 border-border text-muted-foreground/40 cursor-not-allowed line-through",
                        seat.is_available && !isSelected && cn(colors.bg, colors.border, "hover:scale-110 hover:shadow-md text-foreground/70 cursor-pointer"),
                        isSelected && "bg-primary border-primary text-primary-foreground scale-110 shadow-lg ring-2 ring-primary/30"
                      )}
                      title={`${seat.seat_label} - ${colors.label}`}
                    >
                      {seat.is_available ? "" : "×"}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hover tooltip */}
      {hoveredSeat && hoveredSeat.is_available && (
        <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
          <p className="text-xs text-foreground">
            <span className="font-bold">{hoveredSeat.seat_label}</span>
            {" — "}
            <span className="text-muted-foreground capitalize">{hoveredSeat.seat_type}</span>
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-t border-border text-xs">
        {Object.entries(SEAT_COLORS).map(([type, colors]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className={cn("w-4 h-3.5 rounded border", colors.bg, colors.border)} />
            <span className="text-muted-foreground capitalize">{colors.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3.5 rounded border border-border bg-muted/80 flex items-center justify-center text-[8px] text-muted-foreground">×</div>
          <span className="text-muted-foreground">Taken</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-3.5 rounded bg-primary border border-primary" />
          <span className="text-muted-foreground">Selected</span>
        </div>
      </div>
    </div>
  );
}
