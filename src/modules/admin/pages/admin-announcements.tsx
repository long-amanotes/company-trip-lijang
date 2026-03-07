import { useState } from "react";
import { useAnnouncements } from "@/modules/dashboard/hooks/use-announcements";
import { useAnnouncementsMutation } from "@/hooks/useAdminMutations";
import { PageHeader } from "@/modules/admin/components/page-header";
import { DataTable, Column } from "@/modules/admin/components/data-table";
import { FormDialog } from "@/modules/admin/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Pin } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type Announcement = Tables<"announcements">;

const emptyAnnouncement: Partial<TablesInsert<"announcements">> = {
  title: "", content: "", severity: "info", is_pinned: false,
};

const severityColors: Record<string, string> = {
  info: "default",
  warning: "secondary",
  error: "destructive",
};

const AdminAnnouncements = () => {
  const { data: items, isLoading } = useAnnouncements();
  const { create, update, remove } = useAnnouncementsMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [form, setForm] = useState<Partial<TablesInsert<"announcements">>>(emptyAnnouncement);

  const openCreate = () => { setEditing(null); setForm(emptyAnnouncement); setDialogOpen(true); };
  const openEdit = (item: Announcement) => { setEditing(item); setForm(item); setDialogOpen(true); };

  const handleSubmit = () => {
    if (editing) {
      update.mutate({ id: editing.id, ...form } as any, { onSuccess: () => setDialogOpen(false) });
    } else {
      create.mutate(form as TablesInsert<"announcements">, { onSuccess: () => setDialogOpen(false) });
    }
  };

  const set = (key: string, val: string | number | boolean) => setForm((p) => ({ ...p, [key]: val }));

  const columns: Column<Announcement>[] = [
    { key: "title", header: "Title" },
    { key: "severity", header: "Severity", render: (r) => (
      <Badge variant={(severityColors[r.severity] as any) ?? "default"} className="capitalize">{r.severity}</Badge>
    )},
    { key: "is_pinned", header: "Pinned", render: (r) => r.is_pinned ? <Pin className="h-4 w-4 text-primary" /> : <span className="text-muted-foreground">—</span> },
    { key: "content", header: "Preview", render: (r) => <span className="text-muted-foreground truncate max-w-[200px] block">{r.content.slice(0, 50)}...</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Announcements Management" subtitle="Create and manage trip announcements" onAdd={openCreate} addLabel="Add Announcement" />
      <DataTable data={items ?? []} columns={columns} searchKey="title" onEdit={openEdit} onDelete={(id) => remove.mutate(id)} isLoading={isLoading} />

      <FormDialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? "Edit Announcement" : "Add Announcement"} onSubmit={handleSubmit} loading={create.isPending || update.isPending}>
        <div><Label>Title</Label><Input value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>Severity</Label>
            <Select value={form.severity ?? "info"} onValueChange={(v) => set("severity", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="error">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3 pt-6">
            <Switch checked={form.is_pinned ?? false} onCheckedChange={(v) => set("is_pinned", v)} />
            <Label>Pinned</Label>
          </div>
        </div>
        <div><Label>Content</Label><Textarea rows={4} value={form.content ?? ""} onChange={(e) => set("content", e.target.value)} /></div>
      </FormDialog>
    </div>
  );
};

export default AdminAnnouncements;
