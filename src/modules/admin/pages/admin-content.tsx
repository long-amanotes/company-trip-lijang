import { useState } from "react";
import { useContentBlocks } from "@/modules/info/hooks/use-content-blocks";
import { useContentMutation } from "@/hooks/useAdminMutations";
import { PageHeader } from "@/modules/admin/components/page-header";
import { DataTable, Column } from "@/modules/admin/components/data-table";
import { FormDialog } from "@/modules/admin/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type ContentBlock = Tables<"content_blocks">;

const emptyBlock: Partial<TablesInsert<"content_blocks">> = {
  title: "", section: "", content: "", sort_order: 0,
};

const AdminContent = () => {
  const { data: blocks, isLoading } = useContentBlocks();
  const { create, update, remove } = useContentMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ContentBlock | null>(null);
  const [form, setForm] = useState<Partial<TablesInsert<"content_blocks">>>(emptyBlock);

  const openCreate = () => { setEditing(null); setForm(emptyBlock); setDialogOpen(true); };
  const openEdit = (block: ContentBlock) => { setEditing(block); setForm(block); setDialogOpen(true); };

  const handleSubmit = () => {
    if (editing) {
      update.mutate({ id: editing.id, ...form } as any, { onSuccess: () => setDialogOpen(false) });
    } else {
      create.mutate(form as TablesInsert<"content_blocks">, { onSuccess: () => setDialogOpen(false) });
    }
  };

  const set = (key: string, val: string | number) => setForm((p) => ({ ...p, [key]: val }));

  const columns: Column<ContentBlock>[] = [
    { key: "section", header: "Section", render: (r) => <Badge variant="outline">{r.section}</Badge> },
    { key: "title", header: "Title" },
    { key: "content", header: "Preview", render: (r) => <span className="text-muted-foreground truncate max-w-[200px] block">{r.content.slice(0, 60)}...</span> },
    { key: "sort_order", header: "Order" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Content Management" subtitle="Manage info & guide content blocks" onAdd={openCreate} addLabel="Add Block" />
      <DataTable data={blocks ?? []} columns={columns} searchKey="title" onEdit={openEdit} onDelete={(id) => remove.mutate(id)} isLoading={isLoading} />

      <FormDialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? "Edit Content Block" : "Add Content Block"} onSubmit={handleSubmit} loading={create.isPending || update.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>Section</Label><Input value={form.section ?? ""} onChange={(e) => set("section", e.target.value)} placeholder="e.g. packing, health-safety" /></div>
          <div><Label>Title</Label><Input value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
          <div><Label>Sort Order</Label><Input type="number" value={form.sort_order ?? 0} onChange={(e) => set("sort_order", parseInt(e.target.value))} /></div>
        </div>
        <div><Label>Content</Label><Textarea rows={8} value={form.content ?? ""} onChange={(e) => set("content", e.target.value)} /></div>
      </FormDialog>
    </div>
  );
};

export default AdminContent;
