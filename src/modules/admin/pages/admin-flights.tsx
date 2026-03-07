import { useState } from "react";
import { useFlights } from "@/modules/flights/hooks/use-flights";
import { useFlightsMutation } from "@/hooks/useAdminMutations";
import { PageHeader } from "@/modules/admin/components/page-header";
import { DataTable, Column } from "@/modules/admin/components/data-table";
import { FormDialog } from "@/modules/admin/components/form-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import { Badge } from "@/components/ui/badge";

type Flight = Tables<"flights">;

const emptyFlight: Partial<TablesInsert<"flights">> = {
  flight_number: "", airline_code: "", airline_name: "",
  departure_airport_code: "", departure_city: "", departure_country: "",
  arrival_airport_code: "", arrival_city: "", arrival_country: "",
  departure_datetime: "", arrival_datetime: "",
  direction: "outbound", leg_order: 1, notes: "",
};

const AdminFlights = () => {
  const { data: flights, isLoading } = useFlights();
  const { create, update, remove } = useFlightsMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Flight | null>(null);
  const [form, setForm] = useState<Partial<TablesInsert<"flights">>>(emptyFlight);

  const openCreate = () => { setEditing(null); setForm(emptyFlight); setDialogOpen(true); };
  const openEdit = (f: Flight) => {
    setEditing(f);
    setForm({
      ...f,
      departure_datetime: f.departure_datetime.slice(0, 16),
      arrival_datetime: f.arrival_datetime.slice(0, 16),
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      update.mutate({ id: editing.id, ...form } as any, { onSuccess: () => setDialogOpen(false) });
    } else {
      create.mutate(form as TablesInsert<"flights">, { onSuccess: () => setDialogOpen(false) });
    }
  };

  const set = (key: string, val: string | number) => setForm((p) => ({ ...p, [key]: val }));

  const columns: Column<Flight>[] = [
    { key: "flight_number", header: "Flight" },
    { key: "direction", header: "Direction", render: (r) => (
      <Badge variant={r.direction === "outbound" ? "default" : "secondary"} className="capitalize">{r.direction}</Badge>
    )},
    { key: "departure_airport_code", header: "From", render: (r) => `${r.departure_airport_code} (${r.departure_city})` },
    { key: "arrival_airport_code", header: "To", render: (r) => `${r.arrival_airport_code} (${r.arrival_city})` },
    { key: "departure_datetime", header: "Departure", render: (r) => format(new Date(r.departure_datetime), "MMM d, HH:mm") },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Flights Management" subtitle="Manage outbound and return flights" onAdd={openCreate} addLabel="Add Flight" />
      <DataTable data={flights ?? []} columns={columns} searchKey="flight_number" onEdit={openEdit} onDelete={(id) => remove.mutate(id)} isLoading={isLoading} />

      <FormDialog open={dialogOpen} onOpenChange={setDialogOpen} title={editing ? "Edit Flight" : "Add Flight"} onSubmit={handleSubmit} loading={create.isPending || update.isPending}>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>Flight Number</Label><Input value={form.flight_number ?? ""} onChange={(e) => set("flight_number", e.target.value)} /></div>
          <div><Label>Direction</Label>
            <Select value={form.direction ?? "outbound"} onValueChange={(v) => set("direction", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="outbound">Outbound</SelectItem><SelectItem value="return">Return</SelectItem></SelectContent>
            </Select>
          </div>
          <div><Label>Airline Code</Label><Input value={form.airline_code ?? ""} onChange={(e) => set("airline_code", e.target.value)} /></div>
          <div><Label>Airline Name</Label><Input value={form.airline_name ?? ""} onChange={(e) => set("airline_name", e.target.value)} /></div>
          <div><Label>Departure Airport</Label><Input value={form.departure_airport_code ?? ""} onChange={(e) => set("departure_airport_code", e.target.value)} /></div>
          <div><Label>Departure City</Label><Input value={form.departure_city ?? ""} onChange={(e) => set("departure_city", e.target.value)} /></div>
          <div><Label>Departure Country</Label><Input value={form.departure_country ?? ""} onChange={(e) => set("departure_country", e.target.value)} /></div>
          <div><Label>Arrival Airport</Label><Input value={form.arrival_airport_code ?? ""} onChange={(e) => set("arrival_airport_code", e.target.value)} /></div>
          <div><Label>Arrival City</Label><Input value={form.arrival_city ?? ""} onChange={(e) => set("arrival_city", e.target.value)} /></div>
          <div><Label>Arrival Country</Label><Input value={form.arrival_country ?? ""} onChange={(e) => set("arrival_country", e.target.value)} /></div>
          <div><Label>Departure Time</Label><Input type="datetime-local" value={form.departure_datetime ?? ""} onChange={(e) => set("departure_datetime", e.target.value)} /></div>
          <div><Label>Arrival Time</Label><Input type="datetime-local" value={form.arrival_datetime ?? ""} onChange={(e) => set("arrival_datetime", e.target.value)} /></div>
          <div><Label>Leg Order</Label><Input type="number" value={form.leg_order ?? 1} onChange={(e) => set("leg_order", parseInt(e.target.value))} /></div>
        </div>
        <div><Label>Notes</Label><Textarea value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></div>
      </FormDialog>
    </div>
  );
};

export default AdminFlights;
