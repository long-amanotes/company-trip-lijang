import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import {
  withCircularReveal,
  type CircularRevealOrigin,
} from "@/lib/circular-reveal";
import {
  createThemeVariant,
  getThemeColors,
  parseThemeVariant,
  type ResolvedThemeMode,
  type ThemeMode,
} from "@/lib/theme-palettes";

interface ThemeContextValue {
  themeVariant: string;
  themeName: string;
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  setThemeVariant: (variant: string, origin?: CircularRevealOrigin) => Promise<void>;
  setThemeMode: (mode: ThemeMode, origin?: CircularRevealOrigin) => Promise<void>;
}

const STORAGE_KEY = "lijiang-theme";
const ThemeContext = createContext<ThemeContextValue | null>(null);
const DEFAULT_THEME_NAME = "lijiang-paper";
const DEFAULT_THEME_VARIANT = createThemeVariant(DEFAULT_THEME_NAME, "light");
const THEME_REVEAL_DURATION_MS = 500;

function getSystemTheme(): ResolvedThemeMode {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveMode(mode: ThemeMode): ResolvedThemeMode {
  return mode === "system" ? getSystemTheme() : mode;
}

function applyThemeVariant(variant: string) {
  const { themeName, mode } = parseThemeVariant(variant);
  const resolvedMode = resolveMode(mode);
  const colors = getThemeColors(themeName, resolvedMode);
  const root = document.documentElement;

  root.classList.toggle("dark", resolvedMode === "dark");
  root.dataset.themeVariant = variant;
  root.dataset.themeName = themeName;
  root.dataset.themeMode = mode;
  root.dataset.themeResolvedMode = resolvedMode;
  root.style.colorScheme = resolvedMode;

  Object.entries(colors).forEach(([key, value]) => {
    const cssVarName = `--${key.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
    root.style.setProperty(cssVarName, value);
  });
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [themeVariant, setThemeVariantState] = useState<string>(() => {
    if (typeof window === "undefined") {
      return DEFAULT_THEME_VARIANT;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_THEME_VARIANT;
    }

    if (stored === "light" || stored === "dark" || stored === "system") {
      return createThemeVariant(DEFAULT_THEME_NAME, stored);
    }

    return parseThemeVariant(stored).key;
  });
  const [resolvedMode, setResolvedMode] = useState<ResolvedThemeMode>(() => {
    if (typeof window === "undefined") {
      return "light";
    }

    return resolveMode(parseThemeVariant(themeVariant).mode);
  });

  const parsedVariant = useMemo(() => parseThemeVariant(themeVariant), [themeVariant]);

  const commitThemeVariant = useCallback((nextVariant: string) => {
    const normalized = parseThemeVariant(nextVariant).key;
    const nextResolvedMode = resolveMode(parseThemeVariant(normalized).mode);
    setThemeVariantState(normalized);
    setResolvedMode(nextResolvedMode);
    applyThemeVariant(normalized);
    window.localStorage.setItem(STORAGE_KEY, normalized);
  }, []);

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (parsedVariant.mode !== "system") {
        return;
      }

      const nextResolvedMode = getSystemTheme();
      setResolvedMode(nextResolvedMode);
      applyThemeVariant(themeVariant);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [parsedVariant.mode, themeVariant]);

  const setThemeVariant = useCallback(
    async (nextVariant: string, origin?: CircularRevealOrigin) => {
      const applyTheme = () => {
        commitThemeVariant(nextVariant);
      };

      if (origin) {
        await withCircularReveal(applyTheme, {
          ...origin,
          duration: THEME_REVEAL_DURATION_MS,
        });
        return;
      }

      applyTheme();
    },
    [commitThemeVariant]
  );

  const setThemeMode = useCallback(
    async (nextMode: ThemeMode, origin?: CircularRevealOrigin) => {
      await setThemeVariant(createThemeVariant(parsedVariant.themeName, nextMode), origin);
    },
    [parsedVariant.themeName, setThemeVariant]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeVariant: parsedVariant.key,
      themeName: parsedVariant.themeName,
      mode: parsedVariant.mode,
      resolvedMode,
      setThemeVariant,
      setThemeMode,
    }),
    [parsedVariant, resolvedMode, setThemeMode, setThemeVariant]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;
}
