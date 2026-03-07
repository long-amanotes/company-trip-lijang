import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@shared/supabase";
import type { Tables, TablesInsert } from "@shared/types";

type ContentBlock = Tables<"content_blocks">;
type ContentInsert = TablesInsert<"content_blocks">;

const EMPTY: ContentInsert = { title: "", section: "", content: "", sort_order: 0 };

function useContentBlocks() {
  return useQuery({
    queryKey: ["admin_content"],
    queryFn: async () => {
      const { data, error } = await supabase.from("content_blocks").select("*").order("section").order("sort_order");
      if (error) throw error;
      return data as ContentBlock[];
    },
  });
}

const ContentCrudPage = () => {
  const qc = useQueryClient();
  const { data: blocks, isLoading } = useContentBlocks();
  const [editing, setEditing] = useState<ContentBlock | null>(null);
  const [form, setForm] = useState<ContentInsert>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("content_blocks").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("content_blocks").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin_content"] }); setShowForm(false); setEditing(null); setForm(EMPTY); },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("content_blocks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin_content"] }),
  });

  const openEdit = (b: ContentBlock) => { setEditing(b); setForm(b); setShowForm(true); };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Content Blocks</h1>
        <button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm(true); }} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">Add Block</button>
      </div>

      {showForm && (
        <div className="rounded-lg border bg-card p-5 space-y-4">
          <h2 className="text-sm font-bold">{editing ? "Edit Block" : "New Block"}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Title</label>
              <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Section</label>
              <input value={form.section} onChange={(e) => setForm((p) => ({ ...p, section: e.target.value }))} placeholder="e.g. before-we-go, gala-dinner" className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Sort Order</label>
              <input type="number" value={form.sort_order ?? 0} onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1">Content</label>
              <textarea rows={4} value={form.content ?? ""} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} className="w-full rounded border border-input bg-background px-2 py-1.5 text-sm resize-none" />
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

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Title</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Section</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Content</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>}
            {blocks?.map((b) => (
              <tr key={b.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{b.title}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-muted text-xs font-mono">{b.section}</span></td>
                <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{b.content}</td>
                <td className="px-4 py-3 flex gap-2 justify-end">
                  <button onClick={() => openEdit(b)} className="text-xs text-primary hover:underline">Edit</button>
                  <button onClick={() => { if (confirm("Delete?")) remove.mutate(b.id); }} className="text-xs text-destructive hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContentCrudPage;
