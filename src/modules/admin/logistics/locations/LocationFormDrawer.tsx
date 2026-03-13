import { useEffect, useState } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import type { Database } from "@/types/database";

type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
type LocationInsert = Database["public"]["Tables"]["locations"]["Insert"];
type LocationUpdate = Database["public"]["Tables"]["locations"]["Update"];
type LocationType = Database["public"]["Enums"]["location_type"];

interface LocationFormDrawerProps {
  open: boolean;
  onClose: () => void;
  location: LocationRow | null;
  onCreate: (values: LocationInsert) => Promise<void>;
  onUpdate: (id: string, values: LocationUpdate) => Promise<void>;
}

const emptyForm = {
  name: "",
  short_label: "",
  type: "other" as LocationType,
  latitude: "",
  longitude: "",
  address: "",
  airport_code: "",
  city: "",
  country: "",
  cover_image_url: "",
};

export function LocationFormDrawer({ open, onClose, location, onCreate, onUpdate }: LocationFormDrawerProps) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (location) {
      setForm({
        name: location.name,
        short_label: location.short_label || "",
        type: location.type,
        latitude: location.latitude?.toString() || "",
        longitude: location.longitude?.toString() || "",
        address: location.address || "",
        airport_code: location.airport_code || "",
        city: location.city || "",
        country: location.country || "",
        cover_image_url: location.cover_image_url || "",
      });
      return;
    }

    setForm(emptyForm);
  }, [location, open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        short_label: form.short_label || null,
        type: form.type,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        address: form.address || null,
        airport_code: form.airport_code ? form.airport_code.toUpperCase() : null,
        city: form.city || null,
        country: form.country || null,
        cover_image_url: form.cover_image_url || null,
      };

      if (location) {
        await onUpdate(location.id, payload);
      } else {
        await onCreate(payload);
      }

      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "h-8 w-full rounded-lg border border-border/70 bg-card/70 px-3 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border";
  const labelCls = "typography-label font-semibold uppercase tracking-wider text-muted-foreground";

  return (
    <AdminDrawer open={open} onClose={onClose} title={location ? "Edit Location" : "Add Location"} size="default">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Name</label>
          <input type="text" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className={inputCls} placeholder="Lijiang Sanyi Airport" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Short Label</label>
            <input type="text" value={form.short_label} onChange={(event) => setForm((current) => ({ ...current, short_label: event.target.value }))} className={inputCls} placeholder="LJG" />
          </div>
          <div>
            <label className={labelCls}>Type</label>
            <select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as LocationType }))} className={inputCls + " [&>option]:bg-background"}>
              <option value="airport">Airport</option>
              <option value="hotel">Hotel</option>
              <option value="attraction">Attraction</option>
              <option value="pickup">Pickup</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Latitude</label>
            <input type="number" step="any" value={form.latitude} onChange={(event) => setForm((current) => ({ ...current, latitude: event.target.value }))} className={inputCls} placeholder="26.6791" />
          </div>
          <div>
            <label className={labelCls}>Longitude</label>
            <input type="number" step="any" value={form.longitude} onChange={(event) => setForm((current) => ({ ...current, longitude: event.target.value }))} className={inputCls} placeholder="100.2460" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Airport Code</label>
            <input type="text" maxLength={4} value={form.airport_code} onChange={(event) => setForm((current) => ({ ...current, airport_code: event.target.value }))} className={inputCls + " font-mono"} placeholder="LJG" />
          </div>
          <div>
            <label className={labelCls}>City</label>
            <input type="text" value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} className={inputCls} placeholder="Lijiang" />
          </div>
        </div>

        <div>
          <label className={labelCls}>Country</label>
          <input type="text" value={form.country} onChange={(event) => setForm((current) => ({ ...current, country: event.target.value }))} className={inputCls} placeholder="China" />
        </div>

        <div>
          <label className={labelCls}>Address</label>
          <input type="text" value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} className={inputCls} placeholder="Airport or venue address" />
        </div>

        <div>
          <label className={labelCls}>Cover Image URL</label>
          <input type="url" value={form.cover_image_url} onChange={(event) => setForm((current) => ({ ...current, cover_image_url: event.target.value }))} className={inputCls} placeholder="https://..." />
        </div>

        <button type="submit" disabled={saving} className="w-full rounded-lg bg-primary py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          {saving ? "Saving..." : location ? "Update Location" : "Create Location"}
        </button>
      </form>
    </AdminDrawer>
  );
}
