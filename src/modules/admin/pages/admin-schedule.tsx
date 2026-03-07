import { useState, useRef } from "react";
import { useScheduleItems } from "@/modules/schedule/hooks/use-schedule-items";
import { useScheduleItemImages } from "@/modules/schedule/hooks/use-schedule-images";
import { useScheduleMutation, useScheduleImagesMutation } from "@/hooks/useAdminMutations";
import { PageHeader } from "@/modules/admin/components/page-header";
import { DataTable, Column } from "@/modules/admin/components/data-table";
import { FormDialog } from "@/modules/admin/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

type ScheduleItem = Tables<"schedule_items">;

const emptyItem: Partial<TablesInsert<"schedule_items">> = {
  title: "", day_number: 1, time_block: "morning", time_range: "", location: "", description: "", notes: "", sort_order: 0,
};

function ImageManager({ scheduleItemId }: { scheduleItemId: string }) {
  const { data: images, isLoading } = useScheduleItemImages(scheduleItemId);
  const { upload, remove } = useScheduleImagesMutation();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      upload.mutate({ scheduleItemId, file });
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-1.5"><ImageIcon className="h-4 w-4" />Images</Label>
        <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} disabled={upload.isPending}>
          <Upload className="h-3.5 w-3.5 mr-1" />{upload.isPending ? "Uploading..." : "Upload"}
        </Button>
        <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
      </div>
      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading images...</div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {(images ?? []).map((img) => (
            <div key={img.id} className="relative group">
              <img src={img.image_url} alt="" className="w-full aspect-video object-cover rounded-md border border-border" />
              <button
                type="button"
                onClick={() => remove.mutate({ id: img.id, imageUrl: img.image_url })}
                className="absolute top-1 right-1 p-0.5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const AdminSchedule = () => {
  const { data: items, isLoading } = useScheduleItems();
  const { create, update, remove } = useScheduleMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [form, setForm] = useState<Partial<TablesInsert<"schedule_items">>>(emptyItem);

  const openCreate = () => { setEditing(null); setForm(emptyItem); setDialogOpen(true); };
  const openEdit = (item: ScheduleItem) => { setEditing(item); setForm(item); setDialogOpen(true); };

  const handleSubmit = () => {
    if (editing) {
      update.mutate({ id: editing.id, ...form } as any, { onSuccess: () => setDialogOpen(false) });
    } else {
      create.mutate(form as TablesInsert<"schedule_items">, { onSuccess: () => setDialogOpen(false) });
    }
  };

  const set = (key: string, val: string | number) => setForm((p) => ({ ...p, [key]: val }));

  const columns: Column<ScheduleItem>[] = [
    { key: "day_number", header: "Day", render: (r) => <Badge variant="outline">Day {r.day_number}</Badge> },
    { key: "time_block", header: "Period", render: (r) => <Badge variant="secondary" className="capitalize">{r.time_block}</Badge> },
    { key: "title", header: "Title" },
    { key: "time_range", header: "Time", render: (r) => r.time_range || "—" },
    { key: "location", header: "Location", render: (r) => r.location || "—" },
    { key: "sort_order", header: "Order" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Schedule Management" subtitle="Manage daily itinerary items" onAdd={openCreate} addLabel="Add Item" />
      <DataTable data={items ?? []} columns={columns} searchKey="title" onEdit={openEdit} onDelete={(id) => remove.mutate(id)} isLoading={isLoading} />

      <FormDialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? "Edit Item" : "Add Item"} onSubmit={handleSubmit} loading={create.isPending || update.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><Label>Title</Label><Input value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
          <div><Label>Day Number</Label><Input type="number" min={1} max={5} value={form.day_number ?? 1} onChange={(e) => set("day_number", parseInt(e.target.value))} /></div>
          <div><Label>Time Block</Label>
            <Select value={form.time_block ?? "morning"} onValueChange={(v) => set("time_block", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Morning</SelectItem>
                <SelectItem value="afternoon">Afternoon</SelectItem>
                <SelectItem value="evening">Evening</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Time Range</Label><Input value={form.time_range ?? ""} onChange={(e) => set("time_range", e.target.value)} placeholder="e.g. 08:00 – 12:00" /></div>
          <div><Label>Location</Label><Input value={form.location ?? ""} onChange={(e) => set("location", e.target.value)} /></div>
          <div><Label>Sort Order</Label><Input type="number" value={form.sort_order ?? 0} onChange={(e) => set("sort_order", parseInt(e.target.value))} /></div>
        </div>
        <div><Label>Description</Label><Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
        <div><Label>Notes</Label><Textarea value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></div>
        {/* Image management only when editing an existing item */}
        {editing && <ImageManager scheduleItemId={editing.id} />}
      </FormDialog>
    </div>
  );
};

export default AdminSchedule;
