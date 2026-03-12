import { useTranslation } from "react-i18next";
import { Search, UserPlus, Mail } from "lucide-react";
import { useState, useMemo } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { useProfileOptions } from "./hooks/useProfileOptions";

interface AddAdminDrawerProps {
  open: boolean;
  onClose: () => void;
  adminUserIds: string[];
  adminEmails: string[];
  onAdd: (userId: string) => Promise<void>;
  onAddByEmail: (email: string) => Promise<void>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AddAdminDrawer({
  open,
  onClose,
  adminUserIds,
  adminEmails,
  onAdd,
  onAddByEmail,
}: AddAdminDrawerProps) {
  const { t } = useTranslation("admin");
  const { options, isLoading } = useProfileOptions(adminUserIds, open);
  const [search, setSearch] = useState("");
  const [emailInput, setEmailInput] = useState("");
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

  const emailNormalized = emailInput.trim().toLowerCase();
  const emailValid = EMAIL_RE.test(emailNormalized);
  const emailAlreadyAdmin = adminEmails.includes(emailNormalized);

  const handleSubmitUser = async () => {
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

  const handleSubmitEmail = async () => {
    if (!emailValid || emailAlreadyAdmin) return;
    setSaving(true);
    try {
      await onAddByEmail(emailNormalized);
      setEmailInput("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminDrawer open={open} onClose={onClose} title={t("admins.addAdmin")} width="w-[400px]">
      <div className="space-y-5">
        {/* Add by email (works before they sign in) */}
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("admins.addByEmail")}
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="email@company.com"
                className="w-full rounded-lg border border-border bg-accent/60 py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-border focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSubmitEmail}
              disabled={!emailValid || emailAlreadyAdmin || saving}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <UserPlus className="h-3.5 w-3.5" />
              {t("admins.addAdmin")}
            </button>
          </div>
          {emailInput && !emailValid && (
            <p className="text-xs text-amber-400">{t("admins.invalidEmail")}</p>
          )}
          {emailAlreadyAdmin && (
            <p className="text-xs text-muted-foreground">{t("admins.alreadyAdmin")}</p>
          )}
        </div>

        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("admins.orPickUser")}
          </p>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admins.searchUser")}
              className="w-full rounded-lg border border-border bg-accent/60 py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-border focus:outline-none"
            />
          </div>

          {isLoading ? (
            <p className="text-sm text-muted-foreground">{t("loading")}</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("admins.noUsersToAdd")}</p>
          ) : (
            <ul className="max-h-[220px] space-y-1 overflow-y-auto rounded-lg border border-border bg-card/60 p-1">
              {filtered.map((opt) => (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(selectedId === opt.id ? null : opt.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      selectedId === opt.id ? "bg-accent/80 text-foreground" : "text-foreground/85 hover:bg-accent/60"
                    }`}
                  >
                    <span className="font-medium">{opt.display_name || opt.email}</span>
                    {opt.display_name && <span className="text-muted-foreground">{opt.email}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground/85 hover:bg-accent/60"
            >
              {t("dialog.cancel")}
            </button>
            <button
              type="button"
              onClick={handleSubmitUser}
              disabled={!selectedId || saving}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {saving ? t("loading") : t("admins.addAdmin")}
            </button>
          </div>
        </div>
      </div>
    </AdminDrawer>
  );
}
