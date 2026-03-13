import { useEffect, useState } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import type { Database } from "@/types/database";

type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];
type ContactInsert = Database["public"]["Tables"]["contacts"]["Insert"];
type ContactUpdate = Database["public"]["Tables"]["contacts"]["Update"];

interface ContactFormDrawerProps {
  open: boolean;
  onClose: () => void;
  contact: ContactRow | null;
  onCreate: (values: ContactInsert) => Promise<void>;
  onUpdate: (id: string, values: ContactUpdate) => Promise<void>;
}

const emptyForm = {
  name: "",
  role: "",
  phone: "",
  email: "",
  whatsapp_url: "",
  notes: "",
  is_hotline: true,
  is_active: true,
};

export function ContactFormDrawer({ open, onClose, contact, onCreate, onUpdate }: ContactFormDrawerProps) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (contact) {
      setForm({
        name: contact.name,
        role: contact.role || "",
        phone: contact.phone,
        email: contact.email || "",
        whatsapp_url: contact.whatsapp_url || "",
        notes: contact.notes || "",
        is_hotline: contact.is_hotline,
        is_active: contact.is_active,
      });
      return;
    }

    setForm(emptyForm);
  }, [contact, open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        role: form.role || null,
        phone: form.phone.trim(),
        email: form.email || null,
        whatsapp_url: form.whatsapp_url || null,
        notes: form.notes || null,
        is_hotline: form.is_hotline,
        is_active: form.is_active,
      };

      if (contact) {
        await onUpdate(contact.id, payload);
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
    <AdminDrawer open={open} onClose={onClose} title={contact ? "Edit Contact" : "Add Contact"} size="default">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Name</label>
          <input type="text" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className={inputCls} placeholder="Tour Director" />
        </div>

        <div>
          <label className={labelCls}>Role</label>
          <input type="text" value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} className={inputCls} placeholder="Ground logistics" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Phone</label>
            <input type="text" required value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className={inputCls} placeholder="+84..." />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className={inputCls} placeholder="ops@example.com" />
          </div>
        </div>

        <div>
          <label className={labelCls}>WhatsApp URL</label>
          <input type="url" value={form.whatsapp_url} onChange={(event) => setForm((current) => ({ ...current, whatsapp_url: event.target.value }))} className={inputCls} placeholder="https://wa.me/..." />
        </div>

        <div>
          <label className={labelCls}>Notes</label>
          <textarea value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} className={inputCls + " h-24 resize-none py-2"} placeholder="When to call, languages, or escalation guidance." />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-border/70 bg-card/70 px-3 py-2 text-xs text-foreground/85">
            <input type="checkbox" checked={form.is_hotline} onChange={(event) => setForm((current) => ({ ...current, is_hotline: event.target.checked }))} />
            Hotline
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-border/70 bg-card/70 px-3 py-2 text-xs text-foreground/85">
            <input type="checkbox" checked={form.is_active} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))} />
            Active
          </label>
        </div>

        <button type="submit" disabled={saving} className="w-full rounded-lg bg-primary py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          {saving ? "Saving..." : contact ? "Update Contact" : "Create Contact"}
        </button>
      </form>
    </AdminDrawer>
  );
}
