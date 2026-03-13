import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import type { Database } from "@/types/database";

type Flight = Database["public"]["Tables"]["flights"]["Row"];
type FlightInsert = Database["public"]["Tables"]["flights"]["Insert"];
type FlightUpdate = Database["public"]["Tables"]["flights"]["Update"];

interface FlightFormDrawerProps {
  open: boolean;
  onClose: () => void;
  flight: Flight | null;
  onCreate: (values: FlightInsert) => Promise<void>;
  onUpdate: (id: string, values: FlightUpdate) => Promise<void>;
}

const emptyForm: {
  code: string;
  airline: string;
  direction: "departure" | "return";
  origin_airport: string;
  destination_airport: string;
  departure_time: string;
  arrival_time: string;
  notes: string;
} = {
  code: "",
  airline: "",
  direction: "departure",
  origin_airport: "",
  destination_airport: "",
  departure_time: "",
  arrival_time: "",
  notes: "",
};

export function FlightFormDrawer({ open, onClose, flight, onCreate, onUpdate }: FlightFormDrawerProps) {
  const { t } = useTranslation("flights");
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (flight) {
      setForm({
        code: flight.code,
        airline: flight.airline || "",
        direction: flight.direction,
        origin_airport: flight.origin_airport,
        destination_airport: flight.destination_airport,
        departure_time: flight.departure_time.slice(0, 16),
        arrival_time: flight.arrival_time.slice(0, 16),
        notes: flight.notes || "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [flight, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        code: form.code,
        airline: form.airline || null,
        direction: form.direction,
        origin_airport: form.origin_airport,
        destination_airport: form.destination_airport,
        departure_time: form.departure_time,
        arrival_time: form.arrival_time,
        notes: form.notes || null,
      };
      if (flight) {
        await onUpdate(flight.id, data);
      } else {
        await onCreate(data);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "h-8 w-full rounded-lg border border-border/70 bg-card/70 px-3 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border";
  const labelCls = "typography-label font-semibold uppercase tracking-wider text-muted-foreground";

  return (
    <AdminDrawer open={open} onClose={onClose} title={flight ? t("admin.editFlight") : t("admin.addFlight")} size="default">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>{t("admin.flightCode")}</label>
          <input type="text" required value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} className={inputCls} placeholder={t("admin.placeholderCode")} />
        </div>
        <div>
          <label className={labelCls}>{t("admin.airline")}</label>
          <input type="text" value={form.airline} onChange={e => setForm(p => ({ ...p, airline: e.target.value }))} className={inputCls} placeholder={t("admin.placeholderAirline")} />
        </div>
        <div>
          <label className={labelCls}>{t("admin.direction")}</label>
          <select value={form.direction} onChange={e => setForm(p => ({ ...p, direction: e.target.value as "departure" | "return" }))} className={inputCls + " [&>option]:bg-background"}>
            <option value="departure">{t("admin.outbound")}</option>
            <option value="return">{t("admin.return")}</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>{t("admin.originAirport")}</label>
            <input type="text" required maxLength={4} value={form.origin_airport} onChange={e => setForm(p => ({ ...p, origin_airport: e.target.value.toUpperCase() }))} className={inputCls + " font-mono"} placeholder="SGN" />
          </div>
          <div>
            <label className={labelCls}>{t("admin.destinationAirport")}</label>
            <input type="text" required maxLength={4} value={form.destination_airport} onChange={e => setForm(p => ({ ...p, destination_airport: e.target.value.toUpperCase() }))} className={inputCls + " font-mono"} placeholder="KMG" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>{t("admin.departureTime")}</label>
            <input type="datetime-local" required value={form.departure_time} onChange={e => setForm(p => ({ ...p, departure_time: e.target.value }))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t("admin.arrivalTime")}</label>
            <input type="datetime-local" required value={form.arrival_time} onChange={e => setForm(p => ({ ...p, arrival_time: e.target.value }))} className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls}>{t("admin.notes")}</label>
          <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className={inputCls + " h-20 resize-none py-2"} placeholder={t("admin.optionalNotes")} />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-primary py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? t("admin.saving") : flight ? t("admin.updateFlight") : t("admin.createFlight")}
        </button>
      </form>
    </AdminDrawer>
  );
}
