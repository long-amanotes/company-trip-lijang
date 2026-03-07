import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@shared/supabase";
import type { Tables, TablesInsert } from "@shared/types";

type ScheduleItem = Tables<"schedule_items">;
type ScheduleInsert = TablesInsert<"schedule_items">;

const EMPTY: ScheduleInsert = {
  title: "", day_number: 1, time_block: "morning", time_range: "", location: "", description: "", sort_order: 0,
};

function useScheduleItems() {
  return useQuery({
    queryKey: ["admin_schedule"],
    queryFn: async () => {
      const { data, error } = await supabase.from("schedule_items").select("*").order("day_number").order("sort_order");
      if (error) throw error;
      return data as ScheduleItem[];
    },
  });
}

const ScheduleCrudPage = () => {
  const qc = useQueryClient();
  const { data: items, isLoading } = useScheduleItems();
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [form, setForm] = useState<ScheduleInsert>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("schedule_items").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("schedule_items").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_schedule"] }); setShowForm(false); setEditing(null); setForm(EMPTY); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("schedule_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin_schedule"] }),
  });

  const openEdit = (s: ScheduleItem) => { setEditing(s); setForm(s); setShowForm(true); };

  const grouped = (items ?? []).reduce<Record<number, ScheduleItem[]>>((acc, item) => {
    (acc[item.day_number] ||= []).push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Schedule</h1>
        <button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">Add Item</button>
      </div>

      {showForm && (
        <div className="rounded-lg border bg-card p-5 space-y-4">
          <h2 className="text-sm font-bold">{editing ? "Edit Item" : "New Item"}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">Title</label>
              <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            {[
              ["day_number", "Day Number", "number"],
              ["sort_order", "Sort Order", "number"],
              ["time_range", "Time Range", "text"],
              ["location", "Location", "text"],
            ].map(([key, label, type]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
                <input type={type} value={(form[key as keyof ScheduleInsert] as string) ?? ""} onChange={(e) => setForm((p) => ({ ...p, [key]: type === "number" ? Number(e.target.value) : e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Time Block</label>
              <select value={form.time_block} onChange={(e) => setForm((p) => ({ ...p, time_block: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm">
                {["morning", "afternoon", "evening", "full-day"].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
              <textarea rows={2} value={form.description ?? ""} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm resize-none" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => save.mutate()} disabled={save.isPending} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50">
              {save.isPending ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-md border text-sm">Cancel</button>
          </div>
        </div>
      )}

      {isLoading ? <p className="text-muted-foreground">Loading...</p> : Object.entries(grouped).map(([day, dayItems]) => (
        <section key={day}>
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">Day {day}</h2>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Time</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Location</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dayItems.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{item.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.time_range || item.time_block}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.location || "—"}</td>
                    <td className="px-4 py-3 flex gap-2 justify-end">
                      <button onClick={() => openEdit(item)} className="text-xs text-primary hover:underline">Edit</button>
                      <button onClick={() => { if (confirm("Delete?")) remove.mutate(item.id); }} className="text-xs text-destructive hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
};

export default ScheduleCrudPage;
