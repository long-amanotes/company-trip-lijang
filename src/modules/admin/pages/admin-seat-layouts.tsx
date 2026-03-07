import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PageHeader } from "@/modules/admin/components/page-header";
import { FormDialog } from "@/modules/admin/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Plane, Grid3X3, Trash2, Edit, Plus } from "lucide-react";

interface SeatLayout {
  id: string;
  name: string;
  rows: number;
  columns: string[];
  created_at: string;
}

interface Seat {
  id: string;
  layout_id: string;
  seat_label: string;
  row_number: number;
  column_label: string;
  seat_type: string;
  is_available: boolean;
  is_disabled: boolean;
  price_tier: string;
}

function useSeatLayouts() {
  return useQuery({
    queryKey: ["seat_layouts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("seat_layouts").select("*").order("created_at");
      if (error) throw error;
      return data as SeatLayout[];
    },
  });
}

function useSeats(layoutId: string | null) {
  return useQuery({
    queryKey: ["seats", layoutId],
    queryFn: async () => {
      if (!layoutId) return [];
      const { data, error } = await supabase
        .from("seats").select("*")
        .eq("layout_id", layoutId)
        .order("row_number").order("column_label");
      if (error) throw error;
      return data as Seat[];
    },
    enabled: !!layoutId,
  });
}

const SEAT_COLORS: Record<string, string> = {
  business: "bg-amber-200 dark:bg-amber-800 border-amber-400 dark:border-amber-600",
  premium: "bg-blue-200 dark:bg-blue-800 border-blue-400 dark:border-blue-600",
  economy: "bg-secondary border-border",
};

const AdminSeatLayouts = () => {
  const qc = useQueryClient();
  const { data: layouts, isLoading } = useSeatLayouts();
  const [selectedLayout, setSelectedLayout] = useState<string | null>(null);
  const { data: seats } = useSeats(selectedLayout);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [layoutForm, setLayoutForm] = useState({ name: "", rows: 30, columns: "A,B,C,D,E,F" });

  // Seat editing state
  const [editingSeat, setEditingSeat] = useState<Seat | null>(null);
  const [seatDialogOpen, setSeatDialogOpen] = useState(false);
  const [seatForm, setSeatForm] = useState({ seat_type: "economy", is_available: true, is_disabled: false, price_tier: "standard" });

  // Group seats by row
  const seatRows = useMemo(() => {
    if (!seats) return [];
    const map = new Map<number, Seat[]>();
    seats.forEach(s => {
      if (!map.has(s.row_number)) map.set(s.row_number, []);
      map.get(s.row_number)!.push(s);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [seats]);

  const columns = seatRows.length > 0 ? seatRows[0][1].map(s => s.column_label) : [];
  const aisleAfter = Math.floor(columns.length / 2) - 1;

  // Mutations
  const createLayout = useMutation({
    mutationFn: async () => {
      const cols = layoutForm.columns.split(",").map(c => c.trim().toUpperCase());
      const { data, error } = await supabase
        .from("seat_layouts")
        .insert({ name: layoutForm.name, rows: layoutForm.rows, columns: cols })
        .select()
        .single();
      if (error) throw error;
      // Generate seats
      const seatInserts = [];
      for (let r = 1; r <= layoutForm.rows; r++) {
        for (const col of cols) {
          seatInserts.push({
            layout_id: data.id,
            seat_label: `${r}${col}`,
            row_number: r,
            column_label: col,
            seat_type: r <= 3 ? "business" : r <= 8 ? "premium" : "economy",
            price_tier: r <= 3 ? "premium" : r <= 8 ? "plus" : "standard",
          });
        }
      }
      const { error: sErr } = await supabase.from("seats").insert(seatInserts);
      if (sErr) throw sErr;
    },
    onSuccess: () => {
      toast.success("Layout created with seats");
      qc.invalidateQueries({ queryKey: ["seat_layouts"] });
      setDialogOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteLayout = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("seat_layouts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Layout deleted");
      setSelectedLayout(null);
      qc.invalidateQueries({ queryKey: ["seat_layouts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateSeat = useMutation({
    mutationFn: async () => {
      if (!editingSeat) return;
      const { error } = await supabase.from("seats").update({
        seat_type: seatForm.seat_type,
        is_available: seatForm.is_available,
        is_disabled: seatForm.is_disabled,
        price_tier: seatForm.price_tier,
      }).eq("id", editingSeat.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Seat updated");
      qc.invalidateQueries({ queryKey: ["seats", selectedLayout] });
      setSeatDialogOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const openSeatEdit = (seat: Seat) => {
    setEditingSeat(seat);
    setSeatForm({
      seat_type: seat.seat_type,
      is_available: seat.is_available,
      is_disabled: seat.is_disabled,
      price_tier: seat.price_tier,
    });
    setSeatDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seat Layouts"
        subtitle="Configure aircraft seat maps"
        onAdd={() => {
          setLayoutForm({ name: "", rows: 30, columns: "A,B,C,D,E,F" });
          setDialogOpen(true);
        }}
        addLabel="New Layout"
      />

      {/* Layout list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {isLoading && <div className="metronic-card p-6 animate-pulse h-24" />}
        {layouts?.map(layout => (
          <div
            key={layout.id}
            className={cn(
              "metronic-card p-4 cursor-pointer transition-all",
              selectedLayout === layout.id && "ring-2 ring-primary"
            )}
            onClick={() => setSelectedLayout(layout.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Grid3X3 className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{layout.name}</p>
                  <p className="text-xs text-muted-foreground">{layout.rows} rows × {layout.columns.length} cols</p>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteLayout.mutate(layout.id); }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Seat grid editor */}
      {selectedLayout && seats && (
        <div className="metronic-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Seat Map Editor</h3>
            <p className="text-xs text-muted-foreground">Click a seat to edit</p>
          </div>

          {/* Column headers */}
          <div className="overflow-x-auto">
            <div className="inline-flex flex-col gap-1 min-w-fit">
              <div className="flex items-center gap-1">
                <div className="w-7" />
                {columns.map((col, i) => (
                  <div key={col} className={cn("w-8 text-center text-xs font-bold text-muted-foreground", i === aisleAfter && "mr-4")}>
                    {col}
                  </div>
                ))}
              </div>

              {seatRows.map(([rowNum, rowSeats]) => (
                <div key={rowNum} className="flex items-center gap-1">
                  <div className="w-7 text-xs text-muted-foreground text-right pr-1 font-mono">{rowNum}</div>
                  {rowSeats.map((seat, i) => {
                    const colors = SEAT_COLORS[seat.seat_type] || SEAT_COLORS.economy;
                    return (
                      <button
                        key={seat.id}
                        onClick={() => openSeatEdit(seat)}
                        className={cn(
                          "w-8 h-7 rounded text-[9px] font-bold border transition-all hover:scale-110",
                          i === aisleAfter && "mr-4",
                          seat.is_disabled && "opacity-20",
                          !seat.is_available && !seat.is_disabled && "bg-muted border-border text-muted-foreground line-through",
                          seat.is_available && !seat.is_disabled && cn(colors, "text-foreground/70"),
                        )}
                      >
                        {seat.is_disabled ? "—" : seat.is_available ? "" : "×"}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs pt-2 border-t border-border">
            {Object.entries(SEAT_COLORS).map(([type, cls]) => (
              <div key={type} className="flex items-center gap-1.5">
                <div className={cn("w-4 h-3.5 rounded border", cls)} />
                <span className="text-muted-foreground capitalize">{type}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create layout dialog */}
      <FormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Create Seat Layout"
        onSubmit={() => createLayout.mutate()}
        loading={createLayout.isPending}
      >
        <div className="space-y-4">
          <div><Label>Aircraft Name</Label><Input value={layoutForm.name} onChange={e => setLayoutForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Airbus A320" /></div>
          <div><Label>Number of Rows</Label><Input type="number" value={layoutForm.rows} onChange={e => setLayoutForm(p => ({ ...p, rows: parseInt(e.target.value) || 30 }))} /></div>
          <div><Label>Columns (comma-separated)</Label><Input value={layoutForm.columns} onChange={e => setLayoutForm(p => ({ ...p, columns: e.target.value }))} placeholder="A,B,C,D,E,F" /></div>
        </div>
      </FormDialog>

      {/* Edit seat dialog */}
      <FormDialog
        open={seatDialogOpen}
        onOpenChange={setSeatDialogOpen}
        title={`Edit Seat ${editingSeat?.seat_label ?? ""}`}
        onSubmit={() => updateSeat.mutate()}
        loading={updateSeat.isPending}
      >
        <div className="space-y-4">
          <div>
            <Label>Seat Type</Label>
            <Select value={seatForm.seat_type} onValueChange={v => setSeatForm(p => ({ ...p, seat_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="economy">Economy</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="business">Business</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Price Tier</Label>
            <Select value={seatForm.price_tier} onValueChange={v => setSeatForm(p => ({ ...p, price_tier: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="plus">Plus</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label>Available</Label>
            <Switch checked={seatForm.is_available} onCheckedChange={v => setSeatForm(p => ({ ...p, is_available: v }))} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Disabled (hidden)</Label>
            <Switch checked={seatForm.is_disabled} onCheckedChange={v => setSeatForm(p => ({ ...p, is_disabled: v }))} />
          </div>
        </div>
      </FormDialog>
    </div>
  );
};

export default AdminSeatLayouts;
