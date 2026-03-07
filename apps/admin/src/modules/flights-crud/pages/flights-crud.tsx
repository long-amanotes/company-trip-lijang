import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@shared/supabase";
import type { Tables, TablesInsert } from "@shared/types";
import { formatDateTime } from "@shared/utils/format";

type Flight = Tables<"flights">;
type FlightInsert = TablesInsert<"flights">;

const EMPTY: FlightInsert = {
  flight_number: "", airline_name: "", airline_code: "",
  departure_airport_code: "", departure_city: "", departure_country: "",
  departure_datetime: "", arrival_airport_code: "", arrival_city: "",
  arrival_country: "", arrival_datetime: "", direction: "outbound", leg_order: 1,
};

function useFlights() {
  return useQuery({
    queryKey: ["admin_flights"],
    queryFn: async () => {
      const { data, error } = await supabase.from("flights").select("*").order("direction").order("leg_order");
      if (error) throw error;
      return data as Flight[];
    },
  });
}

const FlightsCrudPage = () => {
  const qc = useQueryClient();
  const { data: flights, isLoading } = useFlights();
  const [editing, setEditing] = useState<Flight | null>(null);
  const [form, setForm] = useState<FlightInsert>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("flights").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("flights").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_flights"] }); setShowForm(false); setEditing(null); setForm(EMPTY); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("flights").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin_flights"] }),
  });

  const openEdit = (f: Flight) => { setEditing(f); setForm(f); setShowForm(true); };
  const openNew = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Flights</h1>
        <button onClick={openNew} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">Add Flight</button>
      </div>

      {showForm && (
        <div className="rounded-lg border bg-card p-5 space-y-4">
          <h2 className="text-sm font-bold">{editing ? "Edit Flight" : "New Flight"}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {([
              ["flight_number", "Flight Number"],
              ["airline_name", "Airline Name"],
              ["airline_code", "Airline Code"],
              ["departure_airport_code", "Dep Airport"],
              ["departure_city", "Dep City"],
              ["departure_country", "Dep Country"],
              ["departure_datetime", "Dep Datetime"],
              ["arrival_airport_code", "Arr Airport"],
              ["arrival_city", "Arr City"],
              ["arrival_country", "Arr Country"],
              ["arrival_datetime", "Arr Datetime"],
            ] as [keyof FlightInsert, string][]).map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
                <input
                  type={key.includes("datetime") ? "datetime-local" : "text"}
                  value={(form[key] as string) ?? ""}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Direction</label>
              <select value={form.direction} onChange={(e) => setForm((p) => ({ ...p, direction: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                <option value="outbound">Outbound</option>
                <option value="return">Return</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Leg Order</label>
              <input type="number" value={form.leg_order ?? 1} onChange={(e) => setForm((p) => ({ ...p, leg_order: Number(e.target.value) }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => save.mutate()} disabled={save.isPending} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
              {save.isPending ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-md border text-sm font-medium">Cancel</button>
          </div>
        </div>
      )}

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Flight</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Route</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Departure</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Direction</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>}
            {flights?.map((f) => (
              <tr key={f.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{f.flight_number} <span className="text-muted-foreground text-xs">({f.airline_code})</span></td>
                <td className="px-4 py-3 text-muted-foreground">{f.departure_airport_code} → {f.arrival_airport_code}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDateTime(f.departure_datetime)}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${f.direction === "outbound" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>{f.direction}</span></td>
                <td className="px-4 py-3 flex gap-2 justify-end">
                  <button onClick={() => openEdit(f)} className="text-xs text-primary hover:underline">Edit</button>
                  <button onClick={() => { if (confirm("Delete this flight?")) remove.mutate(f.id); }} className="text-xs text-destructive hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FlightsCrudPage;
