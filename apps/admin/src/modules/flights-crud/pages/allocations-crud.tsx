import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@shared/supabase";
import type { Tables, TablesInsert } from "@shared/types";

type Allocation = Tables<"user_allocations">;
type AllocationInsert = TablesInsert<"user_allocations">;

const EMPTY: AllocationInsert = { user_id: "", outbound_flight_id: null, return_flight_id: null, bus_number: null, hotel_room_number: null };

function useAllocations() {
  return useQuery({
    queryKey: ["admin_allocations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_allocations")
        .select("*, profiles:user_id(display_name, email), outbound_flight:outbound_flight_id(flight_number), return_flight:return_flight_id(flight_number)")
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
}

function useFlightOptions() {
  return useQuery({
    queryKey: ["flight_options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("flights").select("id, flight_number, direction").order("direction").order("leg_order");
      if (error) throw error;
      return data;
    },
  });
}

function useProfileOptions() {
  return useQuery({
    queryKey: ["profile_options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, display_name, email");
      if (error) throw error;
      return data;
    },
  });
}

const AllocationsCrudPage = () => {
  const qc = useQueryClient();
  const { data: allocations, isLoading } = useAllocations();
  const { data: flights } = useFlightOptions();
  const { data: profiles } = useProfileOptions();
  const [editing, setEditing] = useState<Allocation | null>(null);
  const [form, setForm] = useState<AllocationInsert>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("user_allocations").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("user_allocations").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_allocations"] }); setShowForm(false); setEditing(null); setForm(EMPTY); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("user_allocations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin_allocations"] }),
  });

  const openEdit = (a: Allocation) => { setEditing(a); setForm(a); setShowForm(true); };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">User Allocations</h1>
        <button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">Add Allocation</button>
      </div>

      {showForm && (
        <div className="rounded-lg border bg-card p-5 space-y-4">
          <h2 className="text-sm font-bold">{editing ? "Edit Allocation" : "New Allocation"}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">User</label>
              <select value={form.user_id} onChange={(e) => setForm((p) => ({ ...p, user_id: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                <option value="">Select user...</option>
                {profiles?.map((p) => <option key={p.id} value={p.id}>{p.display_name || p.email}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Outbound Flight</label>
              <select value={form.outbound_flight_id ?? ""} onChange={(e) => setForm((p) => ({ ...p, outbound_flight_id: e.target.value || null }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                <option value="">None</option>
                {flights?.filter((f) => f.direction === "outbound").map((f) => <option key={f.id} value={f.id}>{f.flight_number}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Return Flight</label>
              <select value={form.return_flight_id ?? ""} onChange={(e) => setForm((p) => ({ ...p, return_flight_id: e.target.value || null }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                <option value="">None</option>
                {flights?.filter((f) => f.direction === "return").map((f) => <option key={f.id} value={f.id}>{f.flight_number}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Bus Number</label>
              <input value={form.bus_number ?? ""} onChange={(e) => setForm((p) => ({ ...p, bus_number: e.target.value || null }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Hotel Room</label>
              <input value={form.hotel_room_number ?? ""} onChange={(e) => setForm((p) => ({ ...p, hotel_room_number: e.target.value || null }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => save.mutate()} disabled={save.isPending} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">{save.isPending ? "Saving..." : "Save"}</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-md border text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Outbound</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Return</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Bus</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Room</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>}
            {(allocations as any[])?.map((a) => (
              <tr key={a.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{a.profiles?.display_name || a.profiles?.email || a.user_id.slice(0, 8)}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.outbound_flight?.flight_number || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.return_flight?.flight_number || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.bus_number || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.hotel_room_number || "—"}</td>
                <td className="px-4 py-3 flex gap-2 justify-end">
                  <button onClick={() => openEdit(a)} className="text-xs text-primary hover:underline">Edit</button>
                  <button onClick={() => { if (confirm("Delete?")) remove.mutate(a.id); }} className="text-xs text-destructive hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllocationsCrudPage;
