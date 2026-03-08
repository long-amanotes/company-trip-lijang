import i18n from "@/i18n";

/**
 * Get the current locale for formatting (vi or en).
 */
function getLocale(): string {
  const lang = i18n.language?.split("-")[0] ?? "vi";
  return ["vi", "en"].includes(lang) ? lang : "vi";
}

/**
 * Locale-aware date formatting.
 */
export function formatDate(
  value: string | Date | number | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (value == null) return "";
  const locale = getLocale() === "vi" ? "vi-VN" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
  }).format(new Date(value));
}

/**
 * Locale-aware number formatting.
 */
export function formatNumber(
  value: number | null | undefined,
  options?: Intl.NumberFormatOptions
): string {
  if (value == null || Number.isNaN(value)) return "";
  const locale = getLocale() === "vi" ? "vi-VN" : "en-US";
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Format temperature for display (uses current locale for decimals if needed).
 */
export function formatTemperature(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  const locale = getLocale();
  const formatted = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value);
  return `${formatted}°C`;
}
