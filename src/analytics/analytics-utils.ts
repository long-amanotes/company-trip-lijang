import type {
  AnalyticsBaseProps,
  AnalyticsConsentState,
  AnalyticsEventName,
  AnalyticsRole,
} from "@/analytics/analytics-events";
import { getCurrentBuildInfo } from "@/lib/build-info";

const CONSENT_KEY = "lijiang-analytics-consent";
const ANONYMOUS_ID_KEY = "lijiang-analytics-anonymous-id";
const SESSION_KEY = "lijiang-analytics-session";
const ATTRIBUTION_KEY = "lijiang-analytics-attribution";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const DEDUPE_CACHE_MS = 1_500;
const EEA_REGION_CODES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS",
  "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI",
  "ES", "SE", "CH", "GB",
]);
const sensitiveKeyFragments = [
  "admin_note",
  "admin_notes",
  "content",
  "document_body",
  "document_content",
  "email",
  "government",
  "guest_name",
  "html",
  "markdown",
  "note",
  "passport",
  "phone",
  "private_note",
  "question_text",
  "reply_text",
];

type AnalyticsSessionState = {
  currentPath: string | null;
  id: string;
  lastActivityAt: number;
  startedAt: number;
};

type AttributionState = {
  utm_campaign: string | null;
  utm_medium: string | null;
  utm_source: string | null;
};

const dedupeTimestamps = new Map<string, number>();

function getWindow() {
  return typeof window === "undefined" ? null : window;
}

export function generateAnalyticsId(prefix = "ana") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export function detectLocaleRegion() {
  const win = getWindow();
  if (!win) {
    return null;
  }

  const candidates = [
    ...win.navigator.languages,
    win.navigator.language,
    document.documentElement.lang,
  ].filter(Boolean);

  for (const candidate of candidates) {
    const match = candidate.match(/[-_]([A-Za-z]{2})$/);
    if (match?.[1]) {
      return match[1].toUpperCase();
    }
  }

  return null;
}

export function isConsentRequiredByRegion() {
  const forceRegion = import.meta.env.VITE_ANALYTICS_FORCE_REGION?.toUpperCase();
  const region = forceRegion || detectLocaleRegion();
  return Boolean(region && EEA_REGION_CODES.has(region));
}

export function readConsentState(): AnalyticsConsentState {
  const win = getWindow();
  if (!win) {
    return "pending";
  }

  const stored = win.localStorage.getItem(CONSENT_KEY);
  if (stored === "granted" || stored === "denied" || stored === "pending") {
    return stored;
  }

  return isConsentRequiredByRegion() ? "pending" : "granted";
}

export function writeConsentState(state: AnalyticsConsentState) {
  const win = getWindow();
  if (!win) {
    return;
  }

  win.localStorage.setItem(CONSENT_KEY, state);
}

export function getOrCreateAnonymousId() {
  const win = getWindow();
  if (!win) {
    return generateAnalyticsId("anon");
  }

  const existing = win.localStorage.getItem(ANONYMOUS_ID_KEY);
  if (existing) {
    return existing;
  }

  const next = generateAnalyticsId("anon");
  win.localStorage.setItem(ANONYMOUS_ID_KEY, next);
  return next;
}

export function clearAnonymousId() {
  const win = getWindow();
  if (!win) {
    return;
  }

  win.localStorage.removeItem(ANONYMOUS_ID_KEY);
}

function parseSessionState(value: string | null): AnalyticsSessionState | null {
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as AnalyticsSessionState;
    if (!parsed?.id || !parsed.startedAt || !parsed.lastActivityAt) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function writeSessionState(next: AnalyticsSessionState) {
  const win = getWindow();
  if (!win) {
    return;
  }

  win.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
}

export function readAnalyticsSession() {
  const win = getWindow();
  if (!win) {
    return null;
  }

  return parseSessionState(win.sessionStorage.getItem(SESSION_KEY));
}

export function ensureAnalyticsSession(now = Date.now()) {
  const existing = readAnalyticsSession();
  if (!existing || now - existing.lastActivityAt >= SESSION_TIMEOUT_MS) {
    const next = {
      currentPath: null,
      id: generateAnalyticsId("session"),
      lastActivityAt: now,
      startedAt: now,
    };
    writeSessionState(next);
    return {
      isNew: true,
      session: next,
    };
  }

  const next = {
    ...existing,
    lastActivityAt: now,
  };
  writeSessionState(next);
  return {
    isNew: false,
    session: next,
  };
}

export function updateSessionPath(pathname: string, now = Date.now()) {
  const current = ensureAnalyticsSession(now).session;
  const next = {
    ...current,
    currentPath: pathname,
    lastActivityAt: now,
  };
  writeSessionState(next);
  return next;
}

export function clearAnalyticsSession() {
  const win = getWindow();
  if (!win) {
    return;
  }

  win.sessionStorage.removeItem(SESSION_KEY);
}

function parseAttribution(value: string | null): AttributionState {
  if (!value) {
    return {
      utm_campaign: null,
      utm_medium: null,
      utm_source: null,
    };
  }

  try {
    const parsed = JSON.parse(value) as AttributionState;
    return {
      utm_campaign: parsed.utm_campaign ?? null,
      utm_medium: parsed.utm_medium ?? null,
      utm_source: parsed.utm_source ?? null,
    };
  } catch {
    return {
      utm_campaign: null,
      utm_medium: null,
      utm_source: null,
    };
  }
}

export function syncAttribution(search = getWindow()?.location.search ?? "") {
  const win = getWindow();
  if (!win) {
    return {
      utm_campaign: null,
      utm_medium: null,
      utm_source: null,
    };
  }

  const current = parseAttribution(win.localStorage.getItem(ATTRIBUTION_KEY));
  const params = new URLSearchParams(search);
  const next = {
    utm_campaign: params.get("utm_campaign") || current.utm_campaign || null,
    utm_medium: params.get("utm_medium") || current.utm_medium || null,
    utm_source: params.get("utm_source") || current.utm_source || null,
  };

  win.localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
  return next;
}

export function getStoredAttribution() {
  const win = getWindow();
  if (!win) {
    return {
      utm_campaign: null,
      utm_medium: null,
      utm_source: null,
    };
  }

  return parseAttribution(win.localStorage.getItem(ATTRIBUTION_KEY));
}

export function inferRouteContext(pathname: string) {
  const normalizedPath = pathname.split(/[?#]/, 1)[0] || pathname;

  if (normalizedPath.startsWith("/admin/analytics/feature-interest")) {
    return { moduleName: "admin_analytics", pageName: "feature_interest", screenName: "feature_interest" };
  }
  if (normalizedPath.startsWith("/admin/analytics/paths")) {
    return { moduleName: "admin_analytics", pageName: "path_explorer", screenName: "path_explorer" };
  }
  if (normalizedPath.startsWith("/admin/analytics/funnels")) {
    return { moduleName: "admin_analytics", pageName: "funnels", screenName: "funnels" };
  }
  if (normalizedPath.startsWith("/admin/analytics/content-interest")) {
    return { moduleName: "admin_analytics", pageName: "content_interest", screenName: "content_interest" };
  }
  if (normalizedPath.startsWith("/admin/analytics/qna-behavior")) {
    return { moduleName: "admin_analytics", pageName: "qna_behavior", screenName: "qna_behavior" };
  }
  if (normalizedPath.startsWith("/admin/analytics/sessions-v2")) {
    return { moduleName: "admin_analytics", pageName: "session_explorer_v2", screenName: "session_explorer_v2" };
  }
  if (normalizedPath.startsWith("/admin/analytics/sessions")) {
    return { moduleName: "admin_analytics", pageName: "session_explorer", screenName: "session_explorer" };
  }
  if (normalizedPath.startsWith("/admin/analytics/tracking-health")) {
    return { moduleName: "admin_analytics", pageName: "tracking_health", screenName: "tracking_health" };
  }
  if (normalizedPath.startsWith("/admin/analytics")) {
    return { moduleName: "admin_analytics", pageName: "analytics_overview", screenName: "analytics_overview" };
  }
  if (normalizedPath.startsWith("/admin/")) {
    return { moduleName: "admin", pageName: normalizedPath.replace(/^\/admin\//, "").replaceAll("/", "_"), screenName: "admin" };
  }
  if (normalizedPath.startsWith("/dashboard")) {
    return { moduleName: "home", pageName: "dashboard", screenName: "dashboard" };
  }
  if (normalizedPath.startsWith("/journey")) {
    return { moduleName: "journey", pageName: "journey", screenName: "journey" };
  }
  if (normalizedPath.startsWith("/weather")) {
    return { moduleName: "weather", pageName: "weather", screenName: "weather" };
  }
  if (normalizedPath.startsWith("/info")) {
    return { moduleName: "info", pageName: "info", screenName: "info" };
  }
  if (normalizedPath.startsWith("/qna/")) {
    return { moduleName: "qna", pageName: "qna_detail", screenName: "qna_detail" };
  }
  if (normalizedPath.startsWith("/qna")) {
    return { moduleName: "qna", pageName: "qna", screenName: "qna" };
  }
  if (normalizedPath.startsWith("/announcements")) {
    return { moduleName: "announcements", pageName: "announcements", screenName: "announcements" };
  }
  if (normalizedPath.startsWith("/profile")) {
    return { moduleName: "profile", pageName: "profile", screenName: "profile" };
  }
  if (normalizedPath === "/") {
    return { moduleName: "landing", pageName: "public_home", screenName: "public_home" };
  }

  return {
    moduleName: normalizedPath.split("/").filter(Boolean)[0] || "unknown",
    pageName: normalizedPath.replace(/^\//, "").replaceAll("/", "_") || "unknown",
    screenName: normalizedPath.replace(/^\//, "").replaceAll("/", "_") || "unknown",
  };
}

export function parseUserAgent(userAgent = getWindow()?.navigator.userAgent ?? "") {
  const ua = userAgent.toLowerCase();
  const deviceType = /mobile|iphone|android/.test(ua) ? "mobile" : /ipad|tablet/.test(ua) ? "tablet" : "desktop";
  const browser =
    ua.includes("edg/") ? "Edge" :
    ua.includes("chrome/") ? "Chrome" :
    ua.includes("safari/") && !ua.includes("chrome/") ? "Safari" :
    ua.includes("firefox/") ? "Firefox" :
    "Unknown";
  const os =
    ua.includes("windows") ? "Windows" :
    ua.includes("mac os") || ua.includes("macintosh") ? "macOS" :
    ua.includes("iphone") || ua.includes("ipad") ? "iOS" :
    ua.includes("android") ? "Android" :
    ua.includes("linux") ? "Linux" :
    "Unknown";

  return { browser, deviceType, os };
}

function shouldDropKey(key: string) {
  const normalized = key.toLowerCase();
  return sensitiveKeyFragments.some((fragment) => normalized.includes(fragment));
}

function sanitizeValue(key: string, value: unknown): unknown {
  if (value === null || value === undefined) {
    return null;
  }

  if (shouldDropKey(key)) {
    return undefined;
  }

  if (typeof value === "string") {
    return value.length > 240 ? `${value.slice(0, 237)}...` : value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeValue(key, item))
      .filter((item) => item !== undefined);
  }

  if (typeof value === "object") {
    const nextEntries = Object.entries(value as Record<string, unknown>)
      .map(([nestedKey, nestedValue]) => [nestedKey, sanitizeValue(nestedKey, nestedValue)] as const)
      .filter((entry) => entry[1] !== undefined);
    return Object.fromEntries(nextEntries);
  }

  return undefined;
}

export function sanitizeAnalyticsProperties<T extends Record<string, unknown>>(properties: T) {
  return Object.fromEntries(
    Object.entries(properties)
      .map(([key, value]) => [key, sanitizeValue(key, value)] as const)
      .filter((entry) => entry[1] !== undefined),
  ) as Partial<T>;
}

export function hasRequiredProperties(requiredProperties: string[], properties: Record<string, unknown>) {
  return requiredProperties.every((property) => property in properties);
}

export function shouldDedupeEvent(dedupeKey: string, now = Date.now(), ttlMs = DEDUPE_CACHE_MS) {
  const lastTimestamp = dedupeTimestamps.get(dedupeKey);
  if (lastTimestamp && now - lastTimestamp < ttlMs) {
    return true;
  }

  dedupeTimestamps.set(dedupeKey, now);
  return false;
}

export function buildBaseAnalyticsProps(
  eventName: AnalyticsEventName,
  role: AnalyticsRole,
  userId: string | null,
  pagePath: string,
): AnalyticsBaseProps {
  const buildInfo = getCurrentBuildInfo();
  const win = getWindow();
  const { browser, deviceType, os } = parseUserAgent();
  const attribution = getStoredAttribution();
  const resolvedPagePath = pagePath || `${win?.location.pathname ?? "/"}${win?.location.search ?? ""}`;
  const routeContext = inferRouteContext(resolvedPagePath);
  const session = ensureAnalyticsSession().session;

  return {
    anonymous_id: getOrCreateAnonymousId(),
    app_version: buildInfo.version,
    browser,
    build_env: import.meta.env.MODE,
    destination_tab: null,
    device_type: deviceType,
    event_name: eventName,
    locale: win?.navigator.language || document.documentElement.lang || "vi",
    module_name: routeContext.moduleName,
    os,
    page_path: resolvedPagePath,
    page_name: routeContext.pageName,
    platform: "web",
    referrer_url: document.referrer || null,
    referring_domain: document.referrer ? new URL(document.referrer).hostname : null,
    role,
    screen_name: routeContext.screenName,
    session_id: session.id,
    source_tab: null,
    timestamp: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    trip_id: import.meta.env.VITE_TRIP_ID || "lijiang-2026",
    user_id: userId,
    utm_campaign: attribution.utm_campaign,
    utm_medium: attribution.utm_medium,
    utm_source: attribution.utm_source,
  };
}
