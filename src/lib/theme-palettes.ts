export type ThemeMode = "light" | "dark" | "system";
export type ResolvedThemeMode = "light" | "dark";

export type ThemeColors = {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  surfaceGlass: string;
  surfaceGlassBorder: string;
  surfaceShadow: string;
  navSurface: string;
  navBorder: string;
  surfaceElevated: string;
  surfaceOverlay: string;
  textHeading: string;
  textSecondary: string;
  avatarFallback: string;
  avatarFallbackForeground: string;
};

export type ThemePalette = {
  name: string;
  displayName: string;
  light: ThemeColors;
  dark: ThemeColors;
};

const lightBase: ThemeColors = {
  background: "oklch(0.985 0.004 258)",
  foreground: "oklch(0.22 0.02 258)",
  card: "oklch(1 0 0)",
  cardForeground: "oklch(0.22 0.02 258)",
  popover: "oklch(1 0 0)",
  popoverForeground: "oklch(0.22 0.02 258)",
  primary: "oklch(0.31 0.03 257)",
  primaryForeground: "oklch(0.985 0.004 258)",
  secondary: "oklch(0.95 0.007 258)",
  secondaryForeground: "oklch(0.28 0.02 258)",
  muted: "oklch(0.96 0.006 258)",
  mutedForeground: "oklch(0.52 0.016 258)",
  accent: "oklch(0.94 0.015 83)",
  accentForeground: "oklch(0.28 0.02 258)",
  destructive: "oklch(0.62 0.21 27)",
  destructiveForeground: "oklch(0.985 0.004 258)",
  border: "oklch(0.89 0.01 258)",
  input: "oklch(0.89 0.01 258)",
  ring: "oklch(0.58 0.05 257)",
  chart1: "oklch(0.58 0.05 257)",
  chart2: "oklch(0.68 0.15 240)",
  chart3: "oklch(0.74 0.16 70)",
  chart4: "oklch(0.68 0.16 150)",
  chart5: "oklch(0.64 0.18 320)",
  surfaceGlass: "rgba(255, 255, 255, 0.78)",
  surfaceGlassBorder: "rgba(15, 23, 42, 0.08)",
  surfaceShadow: "0 24px 60px rgba(15, 23, 42, 0.08)",
  navSurface: "rgba(255, 255, 255, 0.84)",
  navBorder: "rgba(15, 23, 42, 0.08)",
  surfaceElevated: "oklch(0.99 0.003 258)",
  surfaceOverlay: "oklch(0.97 0.006 258)",
  textHeading: "oklch(0.22 0.02 258)",
  textSecondary: "oklch(0.52 0.016 258)",
  avatarFallback: "oklch(0.58 0.05 257)",
  avatarFallbackForeground: "oklch(0.985 0.004 258)",
};

const darkBase: ThemeColors = {
  background: "oklch(0.16 0.012 258)",
  foreground: "oklch(0.96 0.004 258)",
  card: "oklch(0.205 0.012 258)",
  cardForeground: "oklch(0.96 0.004 258)",
  popover: "oklch(0.205 0.012 258)",
  popoverForeground: "oklch(0.96 0.004 258)",
  primary: "oklch(0.93 0.008 85)",
  primaryForeground: "oklch(0.18 0.012 258)",
  secondary: "oklch(0.26 0.012 258)",
  secondaryForeground: "oklch(0.94 0.004 258)",
  muted: "oklch(0.24 0.01 258)",
  mutedForeground: "oklch(0.72 0.012 258)",
  accent: "oklch(0.31 0.02 85)",
  accentForeground: "oklch(0.96 0.004 258)",
  destructive: "oklch(0.66 0.18 27)",
  destructiveForeground: "oklch(0.98 0.004 258)",
  border: "oklch(0.31 0.01 258)",
  input: "oklch(0.31 0.01 258)",
  ring: "oklch(0.8 0.022 85)",
  chart1: "oklch(0.8 0.022 85)",
  chart2: "oklch(0.73 0.14 240)",
  chart3: "oklch(0.78 0.17 70)",
  chart4: "oklch(0.72 0.16 150)",
  chart5: "oklch(0.72 0.18 320)",
  surfaceGlass: "rgba(17, 17, 21, 0.78)",
  surfaceGlassBorder: "rgba(255, 255, 255, 0.08)",
  surfaceShadow: "0 24px 64px rgba(0, 0, 0, 0.34)",
  navSurface: "rgba(14, 14, 18, 0.82)",
  navBorder: "rgba(255, 255, 255, 0.08)",
  surfaceElevated: "oklch(0.24 0.012 258)",
  surfaceOverlay: "oklch(0.28 0.01 258)",
  textHeading: "oklch(0.96 0.004 258)",
  textSecondary: "oklch(0.72 0.012 258)",
  avatarFallback: "oklch(0.8 0.022 85)",
  avatarFallbackForeground: "oklch(0.18 0.012 258)",
};

function buildThemeColors(base: ThemeColors, overrides: Partial<ThemeColors>): ThemeColors {
  return { ...base, ...overrides };
}

export const themePalettes: ThemePalette[] = [
  {
    name: "lijiang-paper",
    displayName: "Lijiang Paper",
    light: lightBase,
    dark: darkBase,
  },
  {
    name: "jade-mist",
    displayName: "Jade Mist",
    light: buildThemeColors(lightBase, {
      background: "oklch(0.986 0.01 180)",
      card: "oklch(0.995 0.006 180)",
      popover: "oklch(0.997 0.005 180)",
      secondary: "oklch(0.962 0.008 180)",
      muted: "oklch(0.958 0.007 180)",
      primary: "oklch(0.6 0.12 185)",
      primaryForeground: "oklch(0.985 0.004 258)",
      accent: "oklch(0.76 0.14 95)",
      accentForeground: "oklch(0.24 0.015 180)",
      ring: "oklch(0.6 0.12 185)",
      chart1: "oklch(0.6 0.12 185)",
      chart2: "oklch(0.76 0.14 95)",
      chart3: "oklch(0.72 0.16 42)",
      chart4: "oklch(0.66 0.15 155)",
      chart5: "oklch(0.62 0.16 250)",
      surfaceGlass: "rgba(246, 252, 250, 0.82)",
      navSurface: "rgba(248, 253, 251, 0.88)",
      avatarFallback: "oklch(0.6 0.12 185)",
    }),
    dark: buildThemeColors(darkBase, {
      background: "oklch(0.18 0.02 185)",
      card: "oklch(0.225 0.02 185)",
      popover: "oklch(0.26 0.018 185)",
      secondary: "oklch(0.27 0.016 185)",
      muted: "oklch(0.25 0.014 185)",
      primary: "oklch(0.74 0.12 185)",
      primaryForeground: "oklch(0.18 0.02 185)",
      accent: "oklch(0.82 0.14 95)",
      accentForeground: "oklch(0.18 0.02 185)",
      ring: "oklch(0.74 0.12 185)",
      chart1: "oklch(0.74 0.12 185)",
      chart2: "oklch(0.82 0.14 95)",
      chart3: "oklch(0.78 0.16 42)",
      chart4: "oklch(0.72 0.15 155)",
      chart5: "oklch(0.7 0.16 250)",
      surfaceGlass: "rgba(12, 27, 24, 0.82)",
      navSurface: "rgba(11, 24, 22, 0.86)",
      avatarFallback: "oklch(0.74 0.12 185)",
      avatarFallbackForeground: "oklch(0.18 0.02 185)",
    }),
  },
  {
    name: "lake-azure",
    displayName: "Lake Azure",
    light: buildThemeColors(lightBase, {
      background: "oklch(0.987 0.008 245)",
      card: "oklch(0.997 0.004 245)",
      popover: "oklch(0.998 0.003 245)",
      secondary: "oklch(0.962 0.006 245)",
      muted: "oklch(0.957 0.005 245)",
      primary: "oklch(0.62 0.15 245)",
      primaryForeground: "oklch(0.985 0.004 258)",
      accent: "oklch(0.72 0.17 38)",
      accentForeground: "oklch(0.22 0.02 258)",
      ring: "oklch(0.62 0.15 245)",
      chart1: "oklch(0.62 0.15 245)",
      chart2: "oklch(0.69 0.17 210)",
      chart3: "oklch(0.72 0.17 38)",
      chart4: "oklch(0.67 0.16 160)",
      chart5: "oklch(0.66 0.18 300)",
      surfaceGlass: "rgba(246, 249, 255, 0.82)",
      navSurface: "rgba(248, 250, 255, 0.9)",
      avatarFallback: "oklch(0.62 0.15 245)",
    }),
    dark: buildThemeColors(darkBase, {
      background: "oklch(0.18 0.02 245)",
      card: "oklch(0.225 0.02 245)",
      popover: "oklch(0.26 0.02 245)",
      secondary: "oklch(0.27 0.018 245)",
      muted: "oklch(0.25 0.016 245)",
      primary: "oklch(0.74 0.15 245)",
      primaryForeground: "oklch(0.18 0.02 245)",
      accent: "oklch(0.78 0.17 38)",
      accentForeground: "oklch(0.18 0.02 245)",
      ring: "oklch(0.74 0.15 245)",
      chart1: "oklch(0.74 0.15 245)",
      chart2: "oklch(0.78 0.17 210)",
      chart3: "oklch(0.78 0.17 38)",
      chart4: "oklch(0.73 0.16 160)",
      chart5: "oklch(0.72 0.18 300)",
      surfaceGlass: "rgba(12, 18, 29, 0.82)",
      navSurface: "rgba(11, 16, 27, 0.88)",
      avatarFallback: "oklch(0.74 0.15 245)",
      avatarFallbackForeground: "oklch(0.18 0.02 245)",
    }),
  },
  {
    name: "sunrise-amber",
    displayName: "Sunrise Amber",
    light: buildThemeColors(lightBase, {
      background: "oklch(0.986 0.01 70)",
      card: "oklch(0.997 0.005 70)",
      popover: "oklch(0.998 0.004 70)",
      secondary: "oklch(0.964 0.007 70)",
      muted: "oklch(0.958 0.006 70)",
      primary: "oklch(0.74 0.16 68)",
      primaryForeground: "oklch(0.24 0.02 70)",
      accent: "oklch(0.6 0.13 220)",
      accentForeground: "oklch(0.985 0.004 258)",
      ring: "oklch(0.74 0.16 68)",
      chart1: "oklch(0.74 0.16 68)",
      chart2: "oklch(0.6 0.13 220)",
      chart3: "oklch(0.68 0.14 155)",
      chart4: "oklch(0.7 0.15 30)",
      chart5: "oklch(0.66 0.16 320)",
      surfaceGlass: "rgba(255, 250, 242, 0.84)",
      navSurface: "rgba(255, 251, 245, 0.9)",
      avatarFallback: "oklch(0.74 0.16 68)",
      avatarFallbackForeground: "oklch(0.24 0.02 70)",
    }),
    dark: buildThemeColors(darkBase, {
      background: "oklch(0.19 0.018 60)",
      card: "oklch(0.235 0.016 60)",
      popover: "oklch(0.27 0.015 60)",
      secondary: "oklch(0.28 0.012 60)",
      muted: "oklch(0.255 0.012 60)",
      primary: "oklch(0.8 0.16 68)",
      primaryForeground: "oklch(0.2 0.018 60)",
      accent: "oklch(0.7 0.13 220)",
      accentForeground: "oklch(0.95 0.004 258)",
      ring: "oklch(0.8 0.16 68)",
      chart1: "oklch(0.8 0.16 68)",
      chart2: "oklch(0.7 0.13 220)",
      chart3: "oklch(0.74 0.14 155)",
      chart4: "oklch(0.76 0.15 30)",
      chart5: "oklch(0.72 0.16 320)",
      surfaceGlass: "rgba(28, 20, 11, 0.82)",
      navSurface: "rgba(25, 19, 11, 0.88)",
      avatarFallback: "oklch(0.8 0.16 68)",
      avatarFallbackForeground: "oklch(0.2 0.018 60)",
    }),
  },
  {
    name: "orchid-dusk",
    displayName: "Orchid Dusk",
    light: buildThemeColors(lightBase, {
      background: "oklch(0.986 0.008 315)",
      card: "oklch(0.997 0.004 315)",
      popover: "oklch(0.998 0.004 315)",
      secondary: "oklch(0.963 0.006 315)",
      muted: "oklch(0.957 0.005 315)",
      primary: "oklch(0.63 0.22 320)",
      primaryForeground: "oklch(0.985 0.004 258)",
      accent: "oklch(0.76 0.15 55)",
      accentForeground: "oklch(0.26 0.02 55)",
      ring: "oklch(0.63 0.22 320)",
      chart1: "oklch(0.63 0.22 320)",
      chart2: "oklch(0.72 0.18 290)",
      chart3: "oklch(0.76 0.15 55)",
      chart4: "oklch(0.68 0.16 180)",
      chart5: "oklch(0.7 0.18 140)",
      surfaceGlass: "rgba(252, 246, 255, 0.84)",
      navSurface: "rgba(253, 248, 255, 0.9)",
      avatarFallback: "oklch(0.63 0.22 320)",
    }),
    dark: buildThemeColors(darkBase, {
      background: "oklch(0.18 0.022 315)",
      card: "oklch(0.225 0.022 315)",
      popover: "oklch(0.26 0.022 315)",
      secondary: "oklch(0.275 0.018 315)",
      muted: "oklch(0.25 0.017 315)",
      primary: "oklch(0.75 0.22 320)",
      primaryForeground: "oklch(0.18 0.022 315)",
      accent: "oklch(0.8 0.15 55)",
      accentForeground: "oklch(0.2 0.02 55)",
      ring: "oklch(0.75 0.22 320)",
      chart1: "oklch(0.75 0.22 320)",
      chart2: "oklch(0.8 0.18 290)",
      chart3: "oklch(0.8 0.15 55)",
      chart4: "oklch(0.73 0.16 180)",
      chart5: "oklch(0.74 0.18 140)",
      surfaceGlass: "rgba(29, 12, 34, 0.82)",
      navSurface: "rgba(26, 11, 31, 0.88)",
      avatarFallback: "oklch(0.75 0.22 320)",
      avatarFallbackForeground: "oklch(0.18 0.022 315)",
    }),
  },
];

const themePaletteMap = Object.fromEntries(themePalettes.map((palette) => [palette.name, palette])) as Record<string, ThemePalette>;
const modeSet = new Set<ThemeMode>(["light", "dark", "system"]);
const defaultPalette = themePalettes[0];

export type ThemeVariant = {
  key: string;
  themeName: string;
  mode: ThemeMode;
  displayName: string;
};

export function getThemePalette(themeName: string) {
  return themePaletteMap[themeName] ?? defaultPalette;
}

export function getThemeColors(themeName: string, mode: ResolvedThemeMode) {
  return getThemePalette(themeName)[mode];
}

export function createThemeVariant(themeName: string, mode: ThemeMode) {
  return `${getThemePalette(themeName).name}-${mode}`;
}

export function parseThemeVariant(variant: string): ThemeVariant {
  const parts = variant.split("-");
  const maybeMode = parts.at(-1);
  const mode: ThemeMode = maybeMode && modeSet.has(maybeMode as ThemeMode) ? (maybeMode as ThemeMode) : "light";
  const themeName = maybeMode && modeSet.has(maybeMode as ThemeMode) ? parts.slice(0, -1).join("-") : defaultPalette.name;
  const palette = getThemePalette(themeName);

  return {
    key: createThemeVariant(palette.name, mode),
    themeName: palette.name,
    mode,
    displayName: `${palette.displayName} ${mode.charAt(0).toUpperCase()}${mode.slice(1)}`,
  };
}
