import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "vi" as const, label: "VI" },
  { code: "en" as const, label: "EN" },
] as const;

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n } = useTranslation();

  useEffect(() => {
    const lang = i18n.language?.split("-")[0] ?? "vi";
    const supported = ["vi", "en"].includes(lang) ? lang : "vi";
    document.documentElement.lang = supported === "vi" ? "vi" : "en";
  }, [i18n.language]);

  const currentLang = i18n.language?.split("-")[0] ?? "vi";
  const effectiveLang = ["vi", "en"].includes(currentLang) ? currentLang : "vi";

  return (
    <div
      className={cn("flex items-center rounded-lg border border-border bg-card/70 p-0.5", className)}
      role="group"
      aria-label="Language"
    >
      {LANGUAGES.map(({ code, label }) => {
        const isActive = effectiveLang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => i18n.changeLanguage(code)}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
            aria-pressed={isActive}
            aria-label={code === "vi" ? "Tiếng Việt" : "English"}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
