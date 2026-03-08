import { useTranslation } from "react-i18next";
import { Search, UserPlus } from "lucide-react";
import { useState, useMemo } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { useProfileOptions } from "./hooks/useProfileOptions";

interface AddAdminDrawerProps {
  open: boolean;
  onClose: () => void;
  adminUserIds: string[];
  onAdd: (userId: string) => Promise<void>;
}

export function AddAdminDrawer({ open, onClose, adminUserIds, onAdd }: AddAdminDrawerProps) {
  const { t } = useTranslation("admin");
  const { options, isLoading } = useProfileOptions(adminUserIds, open);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.trim().toLowerCase();
    return options.filter(
      (o) =>
        o.email.toLowerCase().includes(q) ||
        (o.display_name ?? "").toLowerCase().includes(q)
    );
  }, [options, search]);

  const handleSubmit = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await onAdd(selectedId);
      setSelectedId(null);
      setSearch("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminDrawer open={open} onClose={onClose} title={t("admins.addAdmin")} width="w-[400px]">
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("admins.searchUser")}
            className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-white/20 focus:outline-none"
          />
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-500">{t("loading")}</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-slate-500">{t("admins.noUsersToAdd")}</p>
        ) : (
          <ul className="max-h-[320px] space-y-1 overflow-y-auto rounded-lg border border-white/10 bg-white/[0.02] p-1">
            {filtered.map((opt) => (
              <li key={opt.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(selectedId === opt.id ? null : opt.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    selectedId === opt.id
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <span className="font-medium">{opt.display_name || opt.email}</span>
                  {opt.display_name && (
                    <span className="text-slate-500">{opt.email}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/5"
          >
            {t("dialog.cancel")}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!selectedId || saving}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-slate-200 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {saving ? t("loading") : t("admins.addAdmin")}
          </button>
        </div>
      </div>
    </AdminDrawer>
  );
}
