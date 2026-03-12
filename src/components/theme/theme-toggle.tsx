import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme/theme-provider";
import {
  createThemeVariant,
  getThemeColors,
  getThemePalette,
  themePalettes,
  type ThemeMode,
} from "@/lib/theme-palettes";

const modeOptions: Array<{ value: ThemeMode; icon: typeof Sun }> = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
];

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  const { themeName, mode, resolvedMode, setThemeVariant } = useTheme();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ThemeMode>(mode);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const previewMode = activeTab === "system" ? resolvedMode : activeTab;
  const activeColors = useMemo(() => getThemeColors(themeName, resolvedMode), [resolvedMode, themeName]);
  const activePalette = getThemePalette(themeName);

  useEffect(() => {
    setActiveTab(mode);
  }, [mode]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-10 w-10 rounded-full border-border/70 bg-card/75 px-0 text-muted-foreground shadow-[var(--surface-shadow)] hover:bg-accent hover:text-foreground"
        aria-label={t("aria.switchTheme", { theme: `${activePalette.displayName} ${t(`theme.${mode}`)}` })}
        aria-expanded={open}
        title={t("aria.switchTheme", { theme: `${activePalette.displayName} ${t(`theme.${mode}`)}` })}
        onClick={() => {
          setActiveTab(mode);
          setOpen((current) => !current);
        }}
      >
        <span
          aria-hidden
          className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full border border-border/80"
          style={{ backgroundColor: activeColors.background }}
        >
          <span
            className="absolute inset-x-0 bottom-0 h-2/5"
            style={{ backgroundColor: activeColors.primary }}
          />
          <Palette className="relative h-3 w-3" style={{ color: activeColors.foreground }} />
        </span>
        <span className="sr-only">{activePalette.displayName}</span>
      </Button>

      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-[var(--surface-shadow)]">
          <div className="border-b border-border px-4 py-3">
            <p className="typography-label text-muted-foreground">{t("theme.selectTheme")}</p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {activePalette.displayName} · {t(`theme.${mode}`)}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-2">
            {modeOptions.map(({ value, icon: Icon }) => {
              const active = activeTab === value;

              return (
                <button
                  key={value}
                  type="button"
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                    active
                      ? "bg-primary/15 text-primary"
                      : "bg-muted/45 text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                  onClick={() => {
                    setActiveTab(value);
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t(`theme.${value}`)}
                </button>
              );
            })}
          </div>

          <div className="max-h-[26rem] space-y-1 overflow-y-auto px-1 pb-1">
            {themePalettes.map((palette) => {
              const isSelected = themeName === palette.name && mode === activeTab;
              const previewColors = palette[previewMode];
              const ModeIcon = modeOptions.find((option) => option.value === activeTab)?.icon ?? Palette;

              return (
                <button
                  key={palette.name}
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                    isSelected
                      ? "border-primary/40 bg-primary/12"
                      : "border-transparent bg-muted/35 hover:border-border hover:bg-secondary/70"
                  )}
                  onClick={async (event) => {
                    await setThemeVariant(createThemeVariant(palette.name, activeTab), {
                      x: event.clientX,
                      y: event.clientY,
                    });
                    setOpen(false);
                  }}
                >
                  <div
                    aria-hidden
                    className="relative h-10 w-16 shrink-0 overflow-hidden rounded-xl border border-border/70"
                    style={{ backgroundColor: previewColors.background }}
                  >
                    <div
                      className="absolute inset-x-2 top-2 h-1.5 rounded-full"
                      style={{ backgroundColor: previewColors.card }}
                    />
                    <div className="absolute bottom-2 left-2 right-2 flex gap-1">
                      <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: previewColors.primary }} />
                      <span className="h-2 flex-1 rounded-full" style={{ backgroundColor: previewColors.accent }} />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={cn("text-sm font-medium", isSelected ? "text-primary" : "text-foreground")}>
                        {palette.displayName}
                      </p>
                      <ModeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t(`theme.${activeTab}`)} {t("theme.themeLabel")}
                    </p>
                  </div>

                  {isSelected ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
