import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

const BASE_REQUIRED_PROPERTIES = [
  "anonymous_id",
  "app_version",
  "browser",
  "build_env",
  "device_type",
  "event_name",
  "locale",
  "os",
  "page_path",
  "page_name",
  "platform",
  "role",
  "screen_name",
  "session_id",
  "timestamp",
  "timezone",
];

const LIVE_EVENT_REQUIREMENTS: Record<string, string[]> = {
  session_start: [],
  session_end: ["duration_ms"],
  login_started: [],
  login_succeeded: [],
  logout_clicked: [],
  page_view: [],
  ui_click: ["click_target"],
  error_occurred: ["error_type"],
  consent_updated: ["consent_state"],
  home_viewed: [],
  module_viewed: ["module_name"],
  path_step_recorded: ["source_tab", "destination_tab", "duration_ms"],
  announcement_opened: ["announcement_id"],
  flights_viewed: [],
  flight_detail_opened: ["flight_id"],
  seat_map_opened: ["flight_id"],
  route_map_interacted: [],
  schedule_viewed: [],
  activity_card_opened: ["activity_id"],
  activity_detail_opened: ["activity_id"],
  location_image_opened: [],
  hotline_clicked_from_schedule: [],
  qna_viewed: [],
  question_created: ["question_id"],
  info_viewed: [],
  guide_section_expanded: ["content_block_id", "content_block_title"],
  external_link_clicked: ["click_target"],
  profile_viewed: [],
  profile_assignment_viewed: [],
  flight_assignment_viewed: [],
  hotel_assignment_viewed: [],
  passport_status_viewed: [],
  analytics_dashboard_viewed: [],
  analytics_filter_applied: ["interaction_type"],
  insight_card_opened: ["click_target"],
  path_node_selected: ["click_target"],
  funnel_selected: ["click_target"],
  replay_opened: ["click_target"],
  tracking_health_viewed: [],
  scroll_depth_reached: ["scroll_bucket"],
  page_section_viewed: ["section_key"],
};

const LIVE_EVENT_MODULES: Record<string, string> = {
  session_start: "Core",
  session_end: "Core",
  login_started: "Auth",
  login_succeeded: "Auth",
  logout_clicked: "Auth",
  page_view: "Core",
  ui_click: "Core",
  error_occurred: "Core",
  consent_updated: "Core",
  home_viewed: "Home",
  module_viewed: "Core",
  path_step_recorded: "Core",
  announcement_opened: "Announcements",
  flights_viewed: "Flights",
  flight_detail_opened: "Flights",
  seat_map_opened: "Flights",
  route_map_interacted: "Journey",
  schedule_viewed: "Schedule",
  activity_card_opened: "Schedule",
  activity_detail_opened: "Schedule",
  location_image_opened: "Schedule",
  hotline_clicked_from_schedule: "Schedule",
  qna_viewed: "Q&A",
  question_created: "Q&A",
  info_viewed: "Info",
  guide_section_expanded: "Info",
  external_link_clicked: "Info",
  profile_viewed: "Profile",
  profile_assignment_viewed: "Profile",
  flight_assignment_viewed: "Profile",
  hotel_assignment_viewed: "Profile",
  passport_status_viewed: "Profile",
  analytics_dashboard_viewed: "Admin Analytics",
  analytics_filter_applied: "Admin Analytics",
  insight_card_opened: "Admin Analytics",
  path_node_selected: "Admin Analytics",
  funnel_selected: "Admin Analytics",
  replay_opened: "Admin Analytics",
  tracking_health_viewed: "Admin Analytics",
  scroll_depth_reached: "Core",
  page_section_viewed: "Core",
};

const FEATURE_ORDER = ["Home", "Announcements", "Flights", "Schedule", "Q&A", "Info", "Profile"];

const FEATURE_EVENT_CONFIG = {
  Announcements: {
    ctaEvents: new Set(["announcement_opened"]),
    events: new Set(["announcement_opened"]),
    openEvents: new Set(["announcement_opened"]),
  },
  Flights: {
    ctaEvents: new Set(["seat_map_opened", "route_map_interacted"]),
    events: new Set(["flights_viewed", "flight_detail_opened", "seat_map_opened", "route_map_interacted"]),
    openEvents: new Set(["flights_viewed", "flight_detail_opened"]),
  },
  Home: {
    ctaEvents: new Set<string>(),
    events: new Set(["home_viewed"]),
    openEvents: new Set(["home_viewed"]),
  },
  Info: {
    ctaEvents: new Set(["external_link_clicked"]),
    events: new Set(["info_viewed", "guide_section_expanded", "external_link_clicked"]),
    openEvents: new Set(["info_viewed", "guide_section_expanded"]),
  },
  Profile: {
    ctaEvents: new Set(["passport_status_viewed"]),
    events: new Set([
      "profile_viewed",
      "profile_assignment_viewed",
      "flight_assignment_viewed",
      "hotel_assignment_viewed",
      "passport_status_viewed",
    ]),
    openEvents: new Set([
      "profile_viewed",
      "profile_assignment_viewed",
      "flight_assignment_viewed",
      "hotel_assignment_viewed",
    ]),
  },
  "Q&A": {
    ctaEvents: new Set(["question_created"]),
    events: new Set(["qna_viewed", "question_created", "reply_created", "question_liked", "poll_viewed", "poll_voted"]),
    openEvents: new Set(["qna_viewed"]),
  },
  Schedule: {
    ctaEvents: new Set(["activity_detail_opened", "location_image_opened", "hotline_clicked_from_schedule", "route_map_interacted"]),
    events: new Set([
      "schedule_viewed",
      "activity_card_opened",
      "activity_detail_opened",
      "location_image_opened",
      "hotline_clicked_from_schedule",
      "route_map_interacted",
    ]),
    openEvents: new Set(["schedule_viewed", "activity_card_opened", "activity_detail_opened"]),
  },
} as const;

type AnalyticsDateRange = {
  from: string;
  label: string;
  to: string;
};

type AnalyticsReportName =
  | "overview"
  | "feature_interest"
  | "paths"
  | "funnels"
  | "content_interest"
  | "qna_behavior"
  | "sessions"
  | "sessions_v2"
  | "tracking_health";

type AnalyticsAdminActionName = "clear_tracking_data";

type AnalyticsReportRequest = {
  compare?: boolean;
  cursor?: string | null;
  dateRange: AnalyticsDateRange;
  filters?: Record<string, string | number | boolean | null>;
  report: AnalyticsReportName;
};

type AnalyticsAdminActionRequest = {
  action: AnalyticsAdminActionName;
};

type AnalyticsRequest = AnalyticsReportRequest | AnalyticsAdminActionRequest;

type EventRow = {
  activityId: string | null;
  actorId: string;
  announcementId: string | null;
  anonymousId: string | null;
  appVersion: string | null;
  browser: string | null;
  buildEnv: string | null;
  clickTarget: string | null;
  consentState: string | null;
  contentBlockId: string | null;
  contentBlockTitle: string | null;
  ctaName: string | null;
  destinationTab: string | null;
  deviceType: string | null;
  distinctId: string;
  durationMs: number | null;
  errorCode: string | null;
  errorType: string | null;
  eventName: string;
  featureName: string | null;
  flightId: string | null;
  interactionType: string | null;
  locale: string | null;
  moduleName: string | null;
  os: string | null;
  pagePath: string | null;
  pageName: string | null;
  pollId: string | null;
  questionId: string | null;
  role: string | null;
  routeId: string | null;
  screenName: string | null;
  scrollBucket: number | null;
  sectionKey: string | null;
  sessionId: string | null;
  sourceTab: string | null;
  timestamp: string;
  timezone: string | null;
  tripId: string | null;
  userId: string | null;
  utmCampaign: string | null;
  utmMedium: string | null;
  utmSource: string | null;
  contentId: string | null;
  contentKind: string | null;
};

type SessionRecordingRow = {
  id: string;
  replayUrl: string | null;
};

type SessionUserEnrichment = {
  avatarUrl: string | null;
  currentPageLabel: string | null;
  currentPagePath: string | null;
  displayName: string | null;
  email: string | null;
  lastSeenAt: string | null;
  userId: string;
};

const SESSION_V2_PAGE_SIZE = 10;
const ACTIVE_VIEW_TTL_MS = 90 * 1000;

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Cache-Control": "no-store", "Content-Type": "application/json" },
  });
}

function isAnalyticsAdminActionRequest(value: AnalyticsRequest | null): value is AnalyticsAdminActionRequest {
  return normalizeString((value as { action?: string } | null)?.action) === "clear_tracking_data";
}

function normalizeString(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function formatLabelDate(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" }).format(date);
}

function formatHourLabel(value: string) {
  const date = new Date(value);
  return `${String(date.getUTCHours()).padStart(2, "0")}:00`;
}

function safeDivide(numerator: number, denominator: number) {
  if (!denominator) {
    return 0;
  }

  return numerator / denominator;
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function roundNumber(value: number, precision = 2) {
  const multiplier = 10 ** precision;
  return Math.round(value * multiplier) / multiplier;
}

function escapeSqlString(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("'", "\\'");
}

function toIsoString(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function getPreviousRange(dateRange: AnalyticsDateRange): AnalyticsDateRange {
  const from = new Date(dateRange.from);
  const to = new Date(dateRange.to);
  const durationMs = Math.max(to.getTime() - from.getTime(), 1);
  const previousTo = new Date(from.getTime());
  const previousFrom = new Date(from.getTime() - durationMs);

  return {
    from: previousFrom.toISOString(),
    label: `${dateRange.label}-previous`,
    to: previousTo.toISOString(),
  };
}

function emptyReportData(report: AnalyticsReportName) {
  switch (report) {
    case "overview":
      return { alerts: [], kpis: [], moduleInterest: [], topContent: [], topPaths: [], trend: [] };
    case "feature_interest":
      return { modules: [] };
    case "paths":
      return { paths: [] };
    case "funnels":
      return { funnels: [] };
    case "content_interest":
      return { content: [] };
    case "qna_behavior":
      return {
        anonymousRatio: 0,
        hourlyActivity: [],
        likes: 0,
        peakUsageHour: "00:00",
        questionsCreated: 0,
        repliesCreated: 0,
        viewers: 0,
        votes: 0,
      };
    case "sessions":
      return { sessions: [] };
    case "sessions_v2":
      return { funnels: [], page: 1, pageSize: SESSION_V2_PAGE_SIZE, selectedSession: null, sessions: [], totalCount: 0 };
    case "tracking_health":
      return { summary: { duplicateRate: 0, eventVolume: 0, healthScore: 100, issues: [], missingEvents: 0, schemaMismatches: 0 } };
  }
}

function notConfiguredResponse(report: AnalyticsReportName, dateRange: AnalyticsDateRange, compare: boolean, message: string) {
  return {
    configured: false,
    data: emptyReportData(report),
    meta: {
      compare,
      generatedAt: new Date().toISOString(),
      message,
      range: dateRange,
    },
  };
}

function configuredResponse(report: AnalyticsReportName, dateRange: AnalyticsDateRange, compare: boolean, data: unknown, message?: string | null) {
  return {
    configured: true,
    data,
    meta: {
      compare,
      generatedAt: new Date().toISOString(),
      message: message ?? null,
      range: dateRange,
    },
  };
}

class PostHogRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PostHogRequestError";
    this.status = status;
  }
}

function createSupabaseClients(req: Request) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authHeader = req.headers.get("Authorization");

  if (!supabaseUrl || !anonKey || !authHeader) {
    return null;
  }

  const user = createClient(supabaseUrl, anonKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
  });

  return {
    // These analytics reads are covered by admin RLS, so the caller-scoped client is a safe fallback.
    db: serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : user,
    user,
  };
}

function getAccessTokenFromAuthHeader(authHeader: string | null) {
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  return authHeader.slice("Bearer ".length).trim() || null;
}

async function requireAdmin(req: Request) {
  const clients = createSupabaseClients(req);
  if (!clients) {
    return { error: jsonResponse({ error: "Missing Supabase auth configuration or Authorization header." }, 401) };
  }

  const accessToken = getAccessTokenFromAuthHeader(req.headers.get("Authorization"));
  if (!accessToken) {
    return { error: jsonResponse({ error: "Unauthorized." }, 401) };
  }

  const { data: userData, error: userError } = await clients.user.auth.getUser(accessToken);
  if (userError || !userData.user) {
    return { error: jsonResponse({ error: "Unauthorized." }, 401) };
  }

  const userId = userData.user.id;
  const roleQuery = await clients.db
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (roleQuery.error) {
    return { error: jsonResponse({ error: `Failed to resolve admin role: ${roleQuery.error.message}` }, 500) };
  }

  const role = normalizeString(roleQuery.data?.role);
  if (role !== "admin") {
    return { error: jsonResponse({ error: "Admin access required." }, 403) };
  }

  return { db: clients.db, userId };
}

async function clearTrackingData(db: ReturnType<typeof createClient>) {
  const [
    { count: pageViewsCount, error: pageViewsCountError },
    { count: activeViewsCount, error: activeViewsCountError },
  ] = await Promise.all([
    db.from("page_views").select("id", { count: "exact", head: true }),
    db.from("user_active_views").select("user_id", { count: "exact", head: true }),
  ]);

  if (pageViewsCountError) {
    throw new Error(`Failed to count page views: ${pageViewsCountError.message}`);
  }

  if (activeViewsCountError) {
    throw new Error(`Failed to count live presence rows: ${activeViewsCountError.message}`);
  }

  const [
    { error: pageViewsDeleteError },
    { error: activeViewsDeleteError },
  ] = await Promise.all([
    db.from("page_views").delete().gte("viewed_at", "1970-01-01T00:00:00Z"),
    db.from("user_active_views").delete().gte("last_seen_at", "1970-01-01T00:00:00Z"),
  ]);

  if (pageViewsDeleteError) {
    throw new Error(`Failed to clear page views: ${pageViewsDeleteError.message}`);
  }

  if (activeViewsDeleteError) {
    throw new Error(`Failed to clear live presence rows: ${activeViewsDeleteError.message}`);
  }

  return {
    cleared: {
      activeViews: activeViewsCount ?? 0,
      pageViews: pageViewsCount ?? 0,
    },
    message: "Cleared Supabase tracking data.",
    ok: true as const,
  };
}

function getPostHogConfig() {
  const apiKey = Deno.env.get("POSTHOG_PERSONAL_API_KEY");
  const host = (Deno.env.get("POSTHOG_HOST") || "https://us.posthog.com").replace(/\/$/, "");
  const projectId = Deno.env.get("POSTHOG_PROJECT_ID");
  const tripId = getAnalyticsTripId();
  const replayTemplate =
    Deno.env.get("POSTHOG_REPLAY_URL_TEMPLATE") ||
    (Deno.env.get("POSTHOG_UI_HOST") || Deno.env.get("VITE_POSTHOG_UI_HOST") || "")
      .replace(/\/$/, "")
      .concat(projectId ? `/project/${projectId}/replay/{sessionId}` : "");

  if (!apiKey || !projectId) {
    return null;
  }

  return {
    apiKey,
    host,
    projectId,
    replayTemplate: replayTemplate || null,
    tripId,
  };
}

function getAnalyticsTripId() {
  return normalizeString(Deno.env.get("POSTHOG_TRIP_ID")) || normalizeString(Deno.env.get("VITE_TRIP_ID"));
}

async function posthogFetch(config: NonNullable<ReturnType<typeof getPostHogConfig>>, path: string, init: RequestInit = {}) {
  const response = await fetch(`${config.host}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new PostHogRequestError(response.status, `PostHog request failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

function mapQueryResults(payload: { columns?: string[]; results?: Array<Record<string, unknown> | unknown[]> }) {
  const rows = payload.results ?? [];
  if (rows.length === 0) {
    return [];
  }

  if (Array.isArray(rows[0])) {
    const columns = payload.columns ?? [];
    return (rows as unknown[][]).map((row) =>
      Object.fromEntries(columns.map((column, index) => [column, row[index] ?? null])),
    );
  }

  return rows as Record<string, unknown>[];
}

async function runHogQL(config: NonNullable<ReturnType<typeof getPostHogConfig>>, query: string) {
  const payload = await posthogFetch(config, `/api/projects/${config.projectId}/query/`, {
    body: JSON.stringify({
      query: {
        kind: "HogQLQuery",
        query,
      },
    }),
    method: "POST",
  });

  return mapQueryResults(payload as { columns?: string[]; results?: Array<Record<string, unknown> | unknown[]> });
}

function buildEventRowsQuery(
  dateRange: AnalyticsDateRange,
  tripId: string | null,
  options: { includeNumericProperties?: boolean } = {},
) {
  const from = escapeSqlString(toIsoString(dateRange.from));
  const to = escapeSqlString(toIsoString(dateRange.to));
  const includeNumericProperties = options.includeNumericProperties ?? true;
  const eventList = Object.keys(LIVE_EVENT_REQUIREMENTS)
    .map((eventName) => `'${escapeSqlString(eventName)}'`)
    .join(", ");
  const tripFilter = tripId
    ? `AND toString(coalesce(properties.trip_id, '')) = '${escapeSqlString(tripId)}'`
    : "";

  return `
    SELECT
      event AS event_name,
      toString(distinct_id) AS distinct_id,
      toString(timestamp) AS event_timestamp,
      toString(coalesce(properties.anonymous_id, '')) AS anonymous_id,
      toString(coalesce(properties.app_version, '')) AS app_version,
      toString(coalesce(properties.browser, '')) AS browser,
      toString(coalesce(properties.build_env, '')) AS build_env,
      toString(coalesce(properties.click_target, '')) AS click_target,
      toString(coalesce(properties.consent_state, '')) AS consent_state,
      toString(coalesce(properties.content_id, '')) AS content_id,
      toString(coalesce(properties.content_kind, '')) AS content_kind,
      toString(coalesce(properties.content_block_id, '')) AS content_block_id,
      toString(coalesce(properties.content_block_title, '')) AS content_block_title,
      toString(coalesce(properties.cta_name, '')) AS cta_name,
      toString(coalesce(properties.destination_tab, '')) AS destination_tab,
      toString(coalesce(properties.device_type, '')) AS device_type,
      ${includeNumericProperties
        ? "ifNull(toString(accurateCastOrNull(properties.duration_ms, 'Float64')), '') AS duration_ms,"
        : "'' AS duration_ms,"}
      toString(coalesce(properties.error_code, '')) AS error_code,
      toString(coalesce(properties.error_type, '')) AS error_type,
      toString(coalesce(properties.feature_name, '')) AS feature_name,
      toString(coalesce(properties.flight_id, '')) AS flight_id,
      toString(coalesce(properties.interaction_type, '')) AS interaction_type,
      toString(coalesce(properties.locale, '')) AS locale,
      toString(coalesce(properties.module_name, '')) AS module_name,
      toString(coalesce(properties.os, '')) AS os,
      toString(coalesce(properties.page_path, '')) AS page_path,
      toString(coalesce(properties.page_name, '')) AS page_name,
      toString(coalesce(properties.poll_id, '')) AS poll_id,
      toString(coalesce(properties.question_id, '')) AS question_id,
      toString(coalesce(properties.role, '')) AS role,
      toString(coalesce(properties.route_id, '')) AS route_id,
      toString(coalesce(properties.screen_name, '')) AS screen_name,
      ${includeNumericProperties
        ? "ifNull(toString(accurateCastOrNull(properties.scroll_bucket, 'Int32')), '') AS scroll_bucket,"
        : "'' AS scroll_bucket,"}
      toString(coalesce(properties.section_key, '')) AS section_key,
      toString(coalesce(properties.session_id, '')) AS session_id,
      toString(coalesce(properties.source_tab, '')) AS source_tab,
      toString(coalesce(properties.timezone, '')) AS timezone,
      toString(coalesce(properties.trip_id, '')) AS trip_id,
      toString(coalesce(properties.user_id, '')) AS user_id,
      toString(coalesce(properties.utm_campaign, '')) AS utm_campaign,
      toString(coalesce(properties.utm_medium, '')) AS utm_medium,
      toString(coalesce(properties.utm_source, '')) AS utm_source,
      toString(coalesce(properties.announcement_id, '')) AS announcement_id,
      toString(coalesce(properties.activity_id, '')) AS activity_id
    FROM events
    WHERE event IN (${eventList})
      AND timestamp >= parseDateTimeBestEffort('${from}')
      AND timestamp <= parseDateTimeBestEffort('${to}')
      ${tripFilter}
    ORDER BY timestamp ASC
    LIMIT 10000
  `;
}

function normalizeEventRow(row: Record<string, unknown>): EventRow {
  const distinctId = normalizeString(row.distinct_id) || `anonymous:${crypto.randomUUID()}`;
  const userId = normalizeString(row.user_id);
  const anonymousId = normalizeString(row.anonymous_id);

  return {
    activityId: normalizeString(row.activity_id),
    actorId: userId || anonymousId || distinctId,
    announcementId: normalizeString(row.announcement_id),
    anonymousId,
    appVersion: normalizeString(row.app_version),
    browser: normalizeString(row.browser),
    buildEnv: normalizeString(row.build_env),
    clickTarget: normalizeString(row.click_target),
    consentState: normalizeString(row.consent_state),
    contentId: normalizeString(row.content_id),
    contentKind: normalizeString(row.content_kind),
    contentBlockId: normalizeString(row.content_block_id),
    contentBlockTitle: normalizeString(row.content_block_title),
    ctaName: normalizeString(row.cta_name),
    destinationTab: normalizeString(row.destination_tab),
    deviceType: normalizeString(row.device_type),
    distinctId,
    durationMs: normalizeNumber(row.duration_ms),
    errorCode: normalizeString(row.error_code),
    errorType: normalizeString(row.error_type),
    eventName: normalizeString(row.event_name) || "unknown",
    featureName: normalizeString(row.feature_name),
    flightId: normalizeString(row.flight_id),
    interactionType: normalizeString(row.interaction_type),
    locale: normalizeString(row.locale),
    moduleName: normalizeString(row.module_name),
    os: normalizeString(row.os),
    pagePath: normalizeString(row.page_path),
    pageName: normalizeString(row.page_name),
    pollId: normalizeString(row.poll_id),
    questionId: normalizeString(row.question_id),
    role: normalizeString(row.role),
    routeId: normalizeString(row.route_id),
    screenName: normalizeString(row.screen_name),
    scrollBucket: normalizeNumber(row.scroll_bucket),
    sectionKey: normalizeString(row.section_key),
    sessionId: normalizeString(row.session_id),
    sourceTab: normalizeString(row.source_tab),
    timestamp: normalizeString(row.event_timestamp) || new Date().toISOString(),
    timezone: normalizeString(row.timezone),
    tripId: normalizeString(row.trip_id),
    userId,
    utmCampaign: normalizeString(row.utm_campaign),
    utmMedium: normalizeString(row.utm_medium),
    utmSource: normalizeString(row.utm_source),
  };
}

async function loadEventRows(config: NonNullable<ReturnType<typeof getPostHogConfig>>, dateRange: AnalyticsDateRange) {
  try {
    const rows = await runHogQL(config, buildEventRowsQuery(dateRange, config.tripId));
    return rows.map(normalizeEventRow);
  } catch (error) {
    if (!(error instanceof PostHogRequestError) || error.status !== 400) {
      throw error;
    }

    console.warn("[posthog-query] retrying HogQL without numeric property projections");
    const fallbackRows = await runHogQL(
      config,
      buildEventRowsQuery(dateRange, config.tripId, { includeNumericProperties: false }),
    );
    return fallbackRows.map(normalizeEventRow);
  }
}

function normalizeSupabaseEventRow(row: Record<string, unknown>): EventRow {
  const metadata = typeof row.metadata === "object" && row.metadata !== null
    ? row.metadata as Record<string, unknown>
    : {};
  const userId = normalizeString(row.user_id);
  const anonymousId = normalizeString(metadata.anonymous_id);
  const sessionId = normalizeString(metadata.session_id);
  const actorId = userId || anonymousId || sessionId || `anonymous:${crypto.randomUUID()}`;

  return {
    activityId: normalizeString(metadata.activity_id),
    actorId,
    announcementId: normalizeString(metadata.announcement_id),
    anonymousId,
    appVersion: normalizeString(metadata.app_version),
    browser: normalizeString(metadata.browser),
    buildEnv: normalizeString(metadata.build_env),
    clickTarget: normalizeString(metadata.click_target),
    consentState: null,
    contentBlockId: normalizeString(metadata.content_block_id),
    contentBlockTitle: normalizeString(metadata.content_block_title),
    contentId: normalizeString(metadata.content_id),
    contentKind: normalizeString(metadata.content_kind),
    ctaName: normalizeString(metadata.cta_name),
    destinationTab: normalizeString(metadata.destination_tab),
    deviceType: normalizeString(metadata.device_type),
    distinctId: anonymousId || userId || sessionId || actorId,
    durationMs: normalizeNumber(metadata.duration_ms),
    errorCode: normalizeString(metadata.error_code),
    errorType: normalizeString(metadata.error_type),
    eventName: normalizeString(metadata.event_name) || "unknown",
    featureName: normalizeString(metadata.feature_name),
    flightId: normalizeString(metadata.flight_id),
    interactionType: normalizeString(metadata.interaction_type),
    locale: normalizeString(metadata.locale),
    moduleName: normalizeString(metadata.module_name),
    os: normalizeString(metadata.os),
    pagePath: normalizeString(row.page_path) || normalizeString(metadata.page_path),
    pageName: normalizeString(metadata.page_name),
    pollId: normalizeString(metadata.poll_id),
    questionId: normalizeString(metadata.question_id),
    role: normalizeString(metadata.role),
    routeId: normalizeString(metadata.route_id),
    screenName: normalizeString(metadata.screen_name),
    scrollBucket: normalizeNumber(metadata.scroll_bucket),
    sectionKey: normalizeString(metadata.section_key),
    sessionId,
    sourceTab: normalizeString(metadata.source_tab),
    timestamp: normalizeString(row.viewed_at) || normalizeString(metadata.timestamp) || new Date().toISOString(),
    timezone: normalizeString(metadata.timezone),
    tripId: normalizeString(metadata.trip_id),
    userId,
    utmCampaign: null,
    utmMedium: null,
    utmSource: null,
  };
}

async function loadSupabaseSessionEventRows(
  admin: ReturnType<typeof createClient>,
  dateRange: AnalyticsDateRange,
  tripId: string | null,
) {
  const query = admin
    .from("page_views")
    .select(`
      page_path,
      metadata,
      user_id,
      viewed_at
    `)
    .gte("viewed_at", dateRange.from)
    .lte("viewed_at", dateRange.to)
    .order("viewed_at", { ascending: true })
    .limit(20000);

  const result = await query;
  if (result.error) {
    throw new Error(`Failed to load Supabase session events: ${result.error.message}`);
  }

  return (result.data ?? [])
    .filter((row) => {
      const metadata = typeof row.metadata === "object" && row.metadata !== null
        ? row.metadata as Record<string, unknown>
        : {};
      const source = normalizeString(metadata.source);
      if (source !== "session_explorer_v2") {
        return false;
      }

      if (!tripId) {
        return true;
      }

      return normalizeString(metadata.trip_id) === tripId;
    })
    .map((row) => normalizeSupabaseEventRow(row as Record<string, unknown>));
}

function getFeatureForRow(row: EventRow) {
  for (const featureName of FEATURE_ORDER) {
    if (FEATURE_EVENT_CONFIG[featureName as keyof typeof FEATURE_EVENT_CONFIG].events.has(row.eventName)) {
      if (featureName === "Flights" && row.featureName === "schedule_map") {
        continue;
      }

      if (featureName === "Schedule" && row.featureName === "flights_map") {
        continue;
      }

      if (featureName === "Flights" && row.eventName === "route_map_interacted" && row.featureName === "schedule_map") {
        continue;
      }

      if (featureName === "Schedule" && row.eventName === "route_map_interacted" && row.featureName === "flights_map") {
        continue;
      }

      return featureName;
    }
  }

  return null;
}

function getRouteFeatureDwell(rows: EventRow[], featureName: string) {
  const directPageMap: Record<string, string> = {
    Announcements: "announcements",
    Home: "dashboard",
    Info: "info",
    Profile: "profile",
    "Q&A": "qna",
  };

  const durationRows = rows.filter((row) => (row.eventName === "page_view" || row.eventName === "path_step_recorded") && typeof row.durationMs === "number");

  if (featureName === "Flights" || featureName === "Schedule") {
    const relatedSessionIds = new Set(
      rows
        .filter((row) => getFeatureForRow(row) === featureName && row.sessionId)
        .map((row) => row.sessionId as string),
    );

    const dwellRows = durationRows.filter(
      (row) => row.pageName === "journey" && row.sessionId && relatedSessionIds.has(row.sessionId),
    );

    const totalDuration = dwellRows.reduce((sum, row) => sum + (row.durationMs || 0), 0);
    return safeDivide(totalDuration, dwellRows.length);
  }

  const pageName = directPageMap[featureName];
  if (!pageName) {
    return 0;
  }

  const dwellRows = durationRows.filter(
    (row) => row.pageName === pageName || row.destinationTab?.toLowerCase() === pageName,
  );
  const totalDuration = dwellRows.reduce((sum, row) => sum + (row.durationMs || 0), 0);
  return safeDivide(totalDuration, dwellRows.length);
}

function computeFeatureInterestRows(rows: EventRow[], weightConfig: Record<string, number>) {
  const baseRows = FEATURE_ORDER.map((featureName) => {
    const config = FEATURE_EVENT_CONFIG[featureName as keyof typeof FEATURE_EVENT_CONFIG];
    const featureRows = rows.filter((row) => getFeatureForRow(row) === featureName);
    const openRows = featureRows.filter((row) => config.openEvents.has(row.eventName));
    const uniqueActors = new Set(openRows.map((row) => row.actorId));
    const totalOpens = openRows.length;
    const repeatOpens = Math.max(totalOpens - uniqueActors.size, 0);
    const meaningfulCtas = featureRows.filter((row) => config.ctaEvents.has(row.eventName)).length;
    const avgDwellMs = getRouteFeatureDwell(rows, featureName);

    return {
      avgDwellMs: Math.round(avgDwellMs),
      ctaCtr: safeDivide(meaningfulCtas, totalOpens),
      interestScore: 0,
      moduleName: featureName,
      repeatOpens,
      totalOpens,
      uniqueViewers: uniqueActors.size,
    };
  });

  const maxUniqueViewers = Math.max(...baseRows.map((row) => row.uniqueViewers), 1);
  const maxRepeatOpens = Math.max(...baseRows.map((row) => row.repeatOpens), 1);
  const maxDwellMs = Math.max(...baseRows.map((row) => row.avgDwellMs), 1);
  const maxCtr = Math.max(...baseRows.map((row) => row.ctaCtr), 1);

  return baseRows
    .map((row) => {
      const normalizedUnique = row.uniqueViewers / maxUniqueViewers;
      const normalizedRepeat = row.repeatOpens / maxRepeatOpens;
      const normalizedDwell = row.avgDwellMs / maxDwellMs;
      const normalizedCtr = row.ctaCtr / maxCtr;

      return {
        ...row,
        interestScore: roundNumber(
          100 *
            ((weightConfig.unique_viewers ?? 0.35) * normalizedUnique +
              (weightConfig.repeat_opens ?? 0.2) * normalizedRepeat +
              (weightConfig.normalized_dwell_time ?? 0.25) * normalizedDwell +
              (weightConfig.meaningful_cta_ctr ?? 0.2) * normalizedCtr),
        ),
      };
    })
    .sort((left, right) => right.interestScore - left.interestScore);
}

function buildTrend(rows: EventRow[]) {
  const byDay = new Map<string, Set<string>>();

  for (const row of rows) {
    const featureName = getFeatureForRow(row);
    if (!featureName) {
      continue;
    }

    const dayKey = row.timestamp.slice(0, 10);
    if (!byDay.has(dayKey)) {
      byDay.set(dayKey, new Set());
    }

    byDay.get(dayKey)?.add(row.actorId);
  }

  return Array.from(byDay.entries())
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([dayKey, actors]) => ({
      label: formatLabelDate(dayKey),
      value: actors.size,
    }));
}

function buildPaths(rows: EventRow[]) {
  const pathRows = rows.filter((row) => row.eventName === "path_step_recorded" && row.sourceTab && row.destinationTab);
  const counts = new Map<string, number>();
  const totalBySource = new Map<string, number>();
  const nextByDestination = new Map<string, Map<string, number>>();

  for (const row of pathRows) {
    const key = `${row.sourceTab}->${row.destinationTab}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    totalBySource.set(row.sourceTab as string, (totalBySource.get(row.sourceTab as string) ?? 0) + 1);

    if (!nextByDestination.has(row.sourceTab as string)) {
      nextByDestination.set(row.sourceTab as string, new Map());
    }

    const sourceMap = nextByDestination.get(row.sourceTab as string) as Map<string, number>;
    sourceMap.set(row.destinationTab as string, (sourceMap.get(row.destinationTab as string) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([key, count]) => {
      const [source, destination] = key.split("->");
      const nextStepsMap = nextByDestination.get(destination) ?? new Map<string, number>();
      const nextStepsTotal = Array.from(nextStepsMap.values()).reduce((sum, value) => sum + value, 0);

      return {
        conversionRate: roundNumber(safeDivide(count, totalBySource.get(source) ?? 0), 4),
        count,
        destination,
        id: key,
        nextSteps: Array.from(nextStepsMap.entries())
          .map(([label, nextCount]) => ({
            count: nextCount,
            label,
            share: roundNumber(safeDivide(nextCount, nextStepsTotal), 4),
          }))
          .sort((left, right) => right.count - left.count)
          .slice(0, 5),
        source,
      };
    })
    .sort((left, right) => right.count - left.count)
    .slice(0, 12);
}

async function loadAnnouncementTitleMap(admin: ReturnType<typeof createClient>, rows: EventRow[]) {
  const announcementIds = Array.from(
    new Set(rows.map((row) => row.announcementId).filter((value): value is string => Boolean(value))),
  );

  if (announcementIds.length === 0) {
    return new Map<string, string>();
  }

  const query = await admin
    .from("announcements")
    .select("id, title")
    .in("id", announcementIds);

  const titleMap = new Map<string, string>();
  for (const row of query.data ?? []) {
    const id = normalizeString(row.id);
    const title = normalizeString(row.title);
    if (id && title) {
      titleMap.set(id, title);
    }
  }

  return titleMap;
}

function buildContentRows(rows: EventRow[], announcementTitleMap: Map<string, string>, weightConfig: Record<string, number>) {
  const grouped = new Map<string, { actors: Set<string>; downstreamActions: number; kind: "announcement" | "guide"; title: string; totalOpens: number }>();

  for (const row of rows) {
    if (row.eventName === "announcement_opened" && row.announcementId) {
      const key = `announcement:${row.announcementId}`;
      const entry = grouped.get(key) ?? {
        actors: new Set<string>(),
        downstreamActions: 0,
        kind: "announcement" as const,
        title: announcementTitleMap.get(row.announcementId) ?? `Announcement ${row.announcementId.slice(0, 8)}`,
        totalOpens: 0,
      };
      entry.actors.add(row.actorId);
      entry.totalOpens += 1;
      grouped.set(key, entry);
      continue;
    }

    if (row.eventName === "guide_section_expanded") {
      const title = row.contentBlockTitle ?? "Guide section";
      const key = `guide:${row.contentBlockId ?? title}`;
      const entry = grouped.get(key) ?? {
        actors: new Set<string>(),
        downstreamActions: 0,
        kind: "guide" as const,
        title,
        totalOpens: 0,
      };
      entry.actors.add(row.actorId);
      entry.totalOpens += 1;
      grouped.set(key, entry);
    }
  }

  const totalActors = Math.max(new Set(rows.map((row) => row.actorId)).size, 1);

  return Array.from(grouped.entries())
    .map(([id, value]) => {
      const uniqueOpens = value.actors.size;
      const repeatOpens = Math.max(value.totalOpens - uniqueOpens, 0);
      const openRate = safeDivide(uniqueOpens, totalActors);
      const downstreamActionRate = safeDivide(value.downstreamActions, value.totalOpens);
      const score =
        100 *
        ((weightConfig.unique_opens ?? 0.45) * openRate +
          (weightConfig.repeat_opens ?? 0.2) * safeDivide(repeatOpens, Math.max(value.totalOpens, 1)) +
          (weightConfig.downstream_action_rate ?? 0.35) * downstreamActionRate);

      return {
        downstreamActionRate: roundNumber(downstreamActionRate, 4),
        id,
        kind: value.kind,
        openRate: roundNumber(openRate, 4),
        repeatOpens,
        score: roundNumber(score),
        title: value.title,
        uniqueOpens,
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 24);
}

function computeDelta(currentValue: number, previousValue: number) {
  if (!previousValue) {
    return null;
  }

  return roundNumber((currentValue - previousValue) / previousValue, 4);
}

function buildOverviewKpis(currentRows: EventRow[], previousRows: EventRow[], moduleRows: ReturnType<typeof computeFeatureInterestRows>) {
  const currentSessions = new Set(currentRows.map((row) => row.sessionId).filter((value): value is string => Boolean(value))).size;
  const previousSessions = new Set(previousRows.map((row) => row.sessionId).filter((value): value is string => Boolean(value))).size;
  const currentActors = new Set(currentRows.map((row) => row.actorId)).size;
  const previousActors = new Set(previousRows.map((row) => row.actorId)).size;
  const currentCtas = currentRows.filter((row) => {
    const feature = getFeatureForRow(row);
    if (!feature) {
      return false;
    }

    return FEATURE_EVENT_CONFIG[feature as keyof typeof FEATURE_EVENT_CONFIG].ctaEvents.has(row.eventName);
  }).length;
  const previousCtas = previousRows.filter((row) => {
    const feature = getFeatureForRow(row);
    if (!feature) {
      return false;
    }

    return FEATURE_EVENT_CONFIG[feature as keyof typeof FEATURE_EVENT_CONFIG].ctaEvents.has(row.eventName);
  }).length;

  return [
    {
      deltaPct: computeDelta(currentActors, previousActors),
      hint: "Unique viewers across tracked trip features.",
      id: "active_viewers",
      label: "Active viewers",
      value: currentActors,
    },
    {
      deltaPct: computeDelta(currentSessions, previousSessions),
      hint: "Distinct analytics sessions in the selected range.",
      id: "sessions",
      label: "Sessions",
      value: currentSessions,
    },
    {
      deltaPct: null,
      hint: "Highest weighted interest score for this range.",
      id: "top_module",
      label: "Top module",
      value: moduleRows[0]?.moduleName ?? "No data",
    },
    {
      deltaPct: computeDelta(currentCtas, previousCtas),
      hint: "Meaningful CTA clicks across instrumented surfaces.",
      id: "cta_clicks",
      label: "Meaningful CTAs",
      value: currentCtas,
    },
  ];
}

function buildTrackingHealthSummary(currentRows: EventRow[], previousRows: EventRow[]) {
  const seenCounts = new Map<string, number>();
  for (const row of currentRows) {
    seenCounts.set(row.eventName, (seenCounts.get(row.eventName) ?? 0) + 1);
  }

  const missingEvents = Object.keys(LIVE_EVENT_REQUIREMENTS).filter((eventName) => !seenCounts.has(eventName));
  const schemaMismatchRows = currentRows.filter((row) => {
    const requiredProperties = [...BASE_REQUIRED_PROPERTIES, ...(LIVE_EVENT_REQUIREMENTS[row.eventName] ?? [])];
    const propertyMap: Record<string, unknown> = {
      activity_id: row.activityId,
      anonymous_id: row.anonymousId,
      announcement_id: row.announcementId,
      app_version: row.appVersion,
      browser: row.browser,
      build_env: row.buildEnv,
      click_target: row.clickTarget,
      consent_state: row.consentState,
      content_block_id: row.contentBlockId,
      content_block_title: row.contentBlockTitle,
      destination_tab: row.destinationTab,
      device_type: row.deviceType,
      duration_ms: row.durationMs,
      error_type: row.errorType,
      event_name: row.eventName,
      flight_id: row.flightId,
      interaction_type: row.interactionType,
      locale: row.locale,
      module_name: row.moduleName,
      os: row.os,
      page_name: row.pageName,
      platform: "web",
      question_id: row.questionId,
      role: row.role,
      screen_name: row.screenName,
      session_id: row.sessionId,
      source_tab: row.sourceTab,
      timestamp: row.timestamp,
      timezone: row.timezone,
    };

    return requiredProperties.some((property) => {
      const value = propertyMap[property];
      return value === null || value === undefined || value === "";
    });
  });

  const duplicateEvents = currentRows.filter((row) => ["session_start", "page_view", "module_viewed", "tab_opened"].includes(row.eventName));
  const duplicateGroups = new Map<string, number>();
  for (const row of duplicateEvents) {
    const roundedTimestamp = row.timestamp.slice(0, 19);
    const key = [
      row.sessionId ?? "no-session",
      row.eventName,
      row.pageName ?? "no-page",
      row.clickTarget ?? "no-click",
      roundedTimestamp,
    ].join("|");
    duplicateGroups.set(key, (duplicateGroups.get(key) ?? 0) + 1);
  }

  let duplicateCount = 0;
  for (const count of duplicateGroups.values()) {
    if (count > 1) {
      duplicateCount += count - 1;
    }
  }

  const currentVolume = currentRows.length;
  const previousVolume = previousRows.length;
  const volumeDeltaRatio = previousVolume ? (currentVolume - previousVolume) / previousVolume : 0;
  const volumeAnomaly =
    previousVolume > 0 &&
    Math.abs(volumeDeltaRatio) >= 0.5 &&
    Math.abs(currentVolume - previousVolume) >= 20;

  const issues = [
    ...missingEvents.slice(0, 12).map((eventName) => ({
      count: 1,
      id: `missing:${eventName}`,
      label: `Missing event: ${eventName}`,
      moduleName: LIVE_EVENT_MODULES[eventName] ?? "Unknown",
      severity: "warning" as const,
    })),
  ];

  if (schemaMismatchRows.length > 0) {
    issues.push({
      count: schemaMismatchRows.length,
      id: "schema_mismatch",
      label: "Events missing required properties",
      moduleName: "Tracking",
      severity: "critical" as const,
    });
  }

  if (duplicateCount > 0) {
    issues.push({
      count: duplicateCount,
      id: "duplicate_events",
      label: "Expected-once events duplicated within the same second",
      moduleName: "Tracking",
      severity: "warning" as const,
    });
  }

  if (volumeAnomaly) {
    issues.push({
      count: Math.abs(currentVolume - previousVolume),
      id: "volume_anomaly",
      label: "Event volume anomaly compared with the previous period",
      moduleName: "Tracking",
      severity: "critical" as const,
    });
  }

  const duplicateRate = safeDivide(duplicateCount, Math.max(duplicateEvents.length, 1));
  const healthScore = clampNumber(
    Math.round(100 - missingEvents.length * 3 - schemaMismatchRows.length * 1.5 - duplicateRate * 100 * 0.5 - (volumeAnomaly ? 10 : 0)),
    0,
    100,
  );

  return {
    alerts: [
      ...(missingEvents.length > 0
        ? [{
            description: `${missingEvents.length} live phase 1 events were not observed in the selected range.`,
            id: "missing_events",
            label: "Instrumentation gap",
            metric: `${missingEvents.length} missing`,
            severity: "warning" as const,
          }]
        : []),
      ...(duplicateCount > 0
        ? [{
            description: `Duplicate expected-once events detected with a ${Math.round(duplicateRate * 100)}% duplicate rate.`,
            id: "duplicate_events",
            label: "Duplicate event risk",
            metric: `${Math.round(duplicateRate * 100)}%`,
            severity: "warning" as const,
          }]
        : []),
      ...(volumeAnomaly
        ? [{
            description: `Event volume moved by ${Math.round(volumeDeltaRatio * 100)}% compared with the previous period.`,
            id: "volume_anomaly",
            label: "Volume anomaly",
            metric: `${Math.round(volumeDeltaRatio * 100)}%`,
            severity: "critical" as const,
          }]
        : []),
    ],
    summary: {
      duplicateRate: roundNumber(duplicateRate, 4),
      eventVolume: currentVolume,
      healthScore,
      issues,
      missingEvents: missingEvents.length,
      schemaMismatches: schemaMismatchRows.length,
    },
  };
}

async function loadMetricConfigs(admin: ReturnType<typeof createClient>) {
  const fallback = {
    feature_interest_weights: {
      meaningful_cta_ctr: 0.2,
      normalized_dwell_time: 0.25,
      repeat_opens: 0.2,
      unique_viewers: 0.35,
    },
    top_content_weights: {
      downstream_action_rate: 0.35,
      repeat_opens: 0.2,
      unique_opens: 0.45,
    },
    tracking_health_thresholds: {
      duplicate_rate: 0.05,
      volume_anomaly_abs: 20,
      volume_anomaly_pct: 0.5,
    },
  };

  try {
    const query = await admin
      .from("analytics_metric_configs")
      .select("metric_key, config_json");

    if (!query.data) {
      return fallback;
    }

    return query.data.reduce((accumulator, row) => {
      const metricKey = normalizeString(row.metric_key);
      if (!metricKey || typeof row.config_json !== "object" || row.config_json === null) {
        return accumulator;
      }

      return {
        ...accumulator,
        [metricKey]: row.config_json,
      };
    }, fallback as Record<string, Record<string, number>>);
  } catch {
    return fallback;
  }
}

function matchesFunnelStep(row: EventRow, step: Record<string, unknown>) {
  if (normalizeString(step.event) !== row.eventName) {
    return false;
  }

  const propertyEquals = (step.property_equals && typeof step.property_equals === "object")
    ? step.property_equals as Record<string, unknown>
    : {};

  return Object.entries(propertyEquals).every(([key, value]) => {
    const rowValue = ({
      activity_id: row.activityId,
      announcement_id: row.announcementId,
      click_target: row.clickTarget,
      content_block_id: row.contentBlockId,
      cta_name: row.ctaName,
      feature_name: row.featureName,
      flight_id: row.flightId,
      interaction_type: row.interactionType,
      page_name: row.pageName,
      question_id: row.questionId,
      route_id: row.routeId,
    } as Record<string, unknown>)[key];

    return rowValue === value;
  });
}

async function loadFunnels(admin: ReturnType<typeof createClient>) {
  try {
    const query = await admin
      .from("analytics_funnel_definitions")
      .select("slug, name, steps_json")
      .order("is_default", { ascending: false })
      .order("name", { ascending: true });

    if ((query.data ?? []).length > 0) {
      return query.data.map((row) => ({
        id: normalizeString(row.slug) ?? crypto.randomUUID(),
        name: normalizeString(row.name) ?? "Untitled Funnel",
        steps: Array.isArray(row.steps_json) ? row.steps_json as Array<Record<string, unknown>> : [],
      }));
    }
  } catch {
    // Fall through to built-in defaults.
  }

  return [
    {
      id: "trip_readiness",
      name: "Trip Readiness",
      steps: [
        { event: "login_succeeded", id: "login", label: "User Login" },
        { event: "profile_viewed", id: "profile", label: "View Profile" },
        { event: "passport_status_viewed", id: "passport", label: "View Passport Status" },
      ],
    },
    {
      id: "community_engagement",
      name: "Community Engagement",
      steps: [
        { event: "home_viewed", id: "home", label: "Home Viewed" },
        { event: "qna_viewed", id: "qna", label: "Q&A Viewed" },
        { event: "question_created", id: "question", label: "Question Created" },
      ],
    },
  ];
}

async function buildFunnels(admin: ReturnType<typeof createClient>, rows: EventRow[]) {
  const funnels = await loadFunnels(admin);
  const rowsByActor = new Map<string, EventRow[]>();

  for (const row of rows) {
    if (!rowsByActor.has(row.actorId)) {
      rowsByActor.set(row.actorId, []);
    }

    rowsByActor.get(row.actorId)?.push(row);
  }

  for (const actorRows of rowsByActor.values()) {
    actorRows.sort((left, right) => left.timestamp.localeCompare(right.timestamp));
  }

  return funnels.map((funnel) => {
    const stepActors = funnel.steps.map(() => new Set<string>());

    for (const [actorId, actorRows] of rowsByActor.entries()) {
      let stepIndex = 0;
      for (const row of actorRows) {
        const currentStep = funnel.steps[stepIndex];
        if (!currentStep) {
          break;
        }

        if (!matchesFunnelStep(row, currentStep)) {
          continue;
        }

        stepActors[stepIndex].add(actorId);
        stepIndex += 1;
      }
    }

    const steps = funnel.steps.map((step, index) => {
      const count = stepActors[index].size;
      const previousCount = index === 0 ? count : stepActors[index - 1].size;
      const conversionRate = index === 0 ? 1 : safeDivide(count, previousCount);
      return {
        conversionRate: roundNumber(conversionRate, 4),
        count,
        dropOffRate: roundNumber(index === 0 ? 0 : 1 - conversionRate, 4),
        label: normalizeString(step.label) ?? `Step ${index + 1}`,
      };
    });

    const firstCount = steps[0]?.count ?? 0;
    const finalCount = steps[steps.length - 1]?.count ?? 0;

    return {
      id: funnel.id,
      name: funnel.name,
      steps,
      successRate: roundNumber(safeDivide(finalCount, Math.max(firstCount, 1)), 4),
    };
  });
}

function detectRageClick(events: EventRow[]) {
  const clickRows = events
    .filter((row) => row.eventName === "ui_click" && row.clickTarget)
    .sort((left, right) => left.timestamp.localeCompare(right.timestamp));

  let consecutiveClicks = 1;
  for (let index = 1; index < clickRows.length; index += 1) {
    const previous = clickRows[index - 1];
    const current = clickRows[index];
    if (
      previous.clickTarget === current.clickTarget &&
      new Date(current.timestamp).getTime() - new Date(previous.timestamp).getTime() <= 1200
    ) {
      consecutiveClicks += 1;
      if (consecutiveClicks >= 5) {
        return true;
      }
      continue;
    }

    consecutiveClicks = 1;
  }

  return false;
}

async function loadSessionRecordings(config: ReturnType<typeof getPostHogConfig>) {
  if (!config) {
    return [];
  }

  try {
    const payload = await posthogFetch(config, `/api/projects/${config.projectId}/session_recordings/?limit=100`);
    const results = Array.isArray((payload as { results?: unknown[] }).results)
      ? (payload as { results: Array<Record<string, unknown>> }).results
      : [];

    return results
      .map((row) => {
        const id = normalizeString(row.id) || normalizeString(row.session_id);
        if (!id) {
          return null;
        }

        const replayUrl = config.replayTemplate
          ? config.replayTemplate
              .replaceAll("{projectId}", config.projectId)
              .replaceAll("{recordingId}", id)
              .replaceAll("{sessionId}", id)
          : null;

        return { id, replayUrl };
      })
      .filter((value): value is SessionRecordingRow => Boolean(value));
  } catch {
    return [];
  }
}

function formatEventName(eventName: string) {
  return eventName
    .split("_")
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveEventPath(row: EventRow) {
  return row.pagePath ?? (row.pageName ? `/${row.pageName}` : "/unknown");
}

function buildStepLabel(row: EventRow) {
  if (row.eventName === "page_view") {
    return `Page View • ${resolveEventPath(row)}`;
  }

  if (row.eventName === "path_step_recorded") {
    return `Move • ${row.sourceTab ?? "unknown"} to ${row.destinationTab ?? "unknown"}`;
  }

  if (row.eventName === "scroll_depth_reached" && row.scrollBucket) {
    return `Scroll Depth • ${row.scrollBucket}%`;
  }

  if (row.eventName === "page_section_viewed" && row.sectionKey) {
    return `Section Viewed • ${row.sectionKey}`;
  }

  if (row.eventName === "ui_click" && row.clickTarget) {
    return `Click • ${row.clickTarget}`;
  }

  if (row.eventName === "error_occurred") {
    return `Error • ${row.errorType ?? "Unknown Error"}`;
  }

  return formatEventName(row.eventName);
}

function buildStepDetail(row: EventRow) {
  if (row.contentKind && row.contentId) {
    return `${row.contentKind} ${row.contentId}`;
  }

  if (row.pagePath) {
    return row.pagePath;
  }

  if (row.clickTarget) {
    return row.clickTarget;
  }

  return row.pageName ?? null;
}

function buildSessionHealth(sortedRows: EventRow[], durationMs: number) {
  const meaningfulEventCount = sortedRows
    .filter((row) => !["page_view", "path_step_recorded", "module_viewed", "session_start"].includes(row.eventName))
    .length;
  const hasError = sortedRows.some((row) => row.eventName === "error_occurred");
  const hasRageClick = detectRageClick(sortedRows);
  const lowQuality = durationMs < 30_000 && meaningfulEventCount < 3;
  const frictionTags = [
    hasError ? "error" : null,
    hasRageClick ? "rage_click" : null,
    lowQuality ? "low_quality" : null,
  ].filter((value): value is string => Boolean(value));

  let healthScore = 100;
  if (lowQuality) {
    healthScore -= 35;
  }
  if (hasError || hasRageClick) {
    healthScore -= 30;
  }
  if (meaningfulEventCount < 5) {
    healthScore -= 10;
  }

  return {
    friction: hasError || hasRageClick,
    frictionTags,
    healthScore: clampNumber(healthScore, 0, 100),
    meaningfulEventCount,
  };
}

async function loadSessionUserEnrichment(admin: ReturnType<typeof createClient>, rows: EventRow[]) {
  const userIds = Array.from(new Set(rows.map((row) => row.userId).filter((value): value is string => Boolean(value))));
  if (userIds.length === 0) {
    return new Map<string, SessionUserEnrichment>();
  }

  const cutoff = new Date(Date.now() - ACTIVE_VIEW_TTL_MS).toISOString();
  const [profilesQuery, activeViewsQuery] = await Promise.all([
    admin
      .from("profiles")
      .select("id, display_name, email, avatar_url")
      .in("id", userIds),
    admin
      .from("user_active_views")
      .select("user_id, page_path, page_label, last_seen_at")
      .in("user_id", userIds)
      .gte("last_seen_at", cutoff),
  ]);

  const activeViewMap = new Map(
    (activeViewsQuery.data ?? []).map((row) => [
      row.user_id,
      {
        currentPageLabel: normalizeString(row.page_label),
        currentPagePath: normalizeString(row.page_path),
        lastSeenAt: normalizeString(row.last_seen_at),
      },
    ]),
  );

  return new Map(
    (profilesQuery.data ?? []).map((profile) => [
      profile.id,
      {
        avatarUrl: normalizeString(profile.avatar_url),
        currentPageLabel: activeViewMap.get(profile.id)?.currentPageLabel ?? null,
        currentPagePath: activeViewMap.get(profile.id)?.currentPagePath ?? null,
        displayName: normalizeString(profile.display_name),
        email: normalizeString(profile.email),
        lastSeenAt: activeViewMap.get(profile.id)?.lastSeenAt ?? null,
        userId: profile.id,
      },
    ]),
  );
}

function buildSessionUser(firstRow: EventRow, enrichment: SessionUserEnrichment | null) {
  if (!firstRow.userId) {
    return {
      avatarUrl: null,
      currentPageLabel: null,
      currentPagePath: null,
      displayName: null,
      email: null,
      isGuest: true,
      isLive: false,
      label: `Guest ${firstRow.actorId.slice(0, 8)}`,
      lastSeenAt: null,
      userId: null,
    };
  }

  const fallbackLabel = `User ${firstRow.userId.slice(0, 8)}`;
  return {
    avatarUrl: enrichment?.avatarUrl ?? null,
    currentPageLabel: enrichment?.currentPageLabel ?? null,
    currentPagePath: enrichment?.currentPagePath ?? null,
    displayName: enrichment?.displayName ?? null,
    email: enrichment?.email ?? null,
    isGuest: false,
    isLive: Boolean(enrichment?.lastSeenAt),
    label: enrichment?.displayName ?? enrichment?.email ?? fallbackLabel,
    lastSeenAt: enrichment?.lastSeenAt ?? null,
    userId: firstRow.userId,
  };
}

function matchesSessionQuery(session: {
  entryPath: string;
  id: string;
  lastPath: string;
  summary: string;
  user: {
    currentPagePath: string | null;
    displayName: string | null;
    email: string | null;
    label: string;
  };
}, query: string | null) {
  if (!query) {
    return true;
  }

  const haystack = [
    session.id,
    session.entryPath,
    session.lastPath,
    session.summary,
    session.user.currentPagePath,
    session.user.displayName,
    session.user.email,
    session.user.label,
  ]
    .filter((value): value is string => Boolean(value))
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.toLowerCase());
}

function parseSessionsV2Filters(filters: Record<string, string | number | boolean | null> | undefined) {
  const readBoolean = (key: string) => filters?.[key] === true || filters?.[key] === "true";
  const parsedPage = Number(filters?.page ?? 1);

  return {
    frictionOnly: readBoolean("frictionOnly"),
    liveOnly: readBoolean("liveOnly"),
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1,
    query: normalizeString(typeof filters?.query === "string" ? filters.query : null),
    replayOnly: readBoolean("replayOnly"),
    selectedSessionId: normalizeString(typeof filters?.sessionId === "string" ? filters.sessionId : null),
  };
}

async function buildSessionsV2(
  admin: ReturnType<typeof createClient>,
  config: ReturnType<typeof getPostHogConfig>,
  rows: EventRow[],
  filters: Record<string, string | number | boolean | null> | undefined,
) {
  const parsedFilters = parseSessionsV2Filters(filters);
  const [funnels, recordings, userMap] = await Promise.all([
    buildFunnels(admin, rows),
    loadSessionRecordings(config),
    loadSessionUserEnrichment(admin, rows),
  ]);
  const recordingMap = new Map(recordings.map((recording) => [recording.id, recording.replayUrl]));
  const rowsBySession = new Map<string, EventRow[]>();

  for (const row of rows) {
    if (!row.sessionId) {
      continue;
    }

    if (!rowsBySession.has(row.sessionId)) {
      rowsBySession.set(row.sessionId, []);
    }

    rowsBySession.get(row.sessionId)?.push(row);
  }

  const sessions = Array.from(rowsBySession.entries()).map(([sessionId, sessionRows]) => {
    const sortedRows = [...sessionRows].sort((left, right) => left.timestamp.localeCompare(right.timestamp));
    const firstRow = sortedRows[0];
    const lastRow = sortedRows[sortedRows.length - 1];
    const durationFromTime = new Date(lastRow.timestamp).getTime() - new Date(firstRow.timestamp).getTime();
    const durationMs = Math.max(
      durationFromTime,
      sortedRows.reduce((sum, row) => sum + (row.durationMs || 0), 0),
      0,
    );
    const moduleCount = new Set(
      sortedRows.map((row) => row.moduleName).filter((value): value is string => Boolean(value)),
    ).size;
    const health = buildSessionHealth(sortedRows, durationMs);
    const user = buildSessionUser(firstRow, firstRow.userId ? userMap.get(firstRow.userId) ?? null : null);
    const entryPath = resolveEventPath(firstRow);
    const lastPath = resolveEventPath(lastRow);
    const hasReplay = recordingMap.has(sessionId);
    const replayUrl = recordingMap.get(sessionId) ?? null;
    const steps = sortedRows.map((row, index) => ({
      clickTarget: row.clickTarget,
      contentId: row.contentId,
      contentKind: row.contentKind,
      ctaName: row.ctaName,
      detail: buildStepDetail(row),
      durationMs: row.durationMs,
      eventName: row.eventName,
      id: `${sessionId}:${index}`,
      pagePath: resolveEventPath(row),
      scrollBucket: row.scrollBucket,
      sectionKey: row.sectionKey,
      severity: row.eventName === "error_occurred"
        ? "critical"
        : health.friction && row.eventName === "ui_click"
          ? "warning"
          : "normal",
      timestamp: row.timestamp,
    }));

    return {
      durationMs,
      entryPath,
      eventCount: sortedRows.length,
      friction: health.friction,
      frictionTags: health.frictionTags,
      hasReplay,
      healthScore: health.healthScore,
      id: sessionId,
      lastPath,
      lastTimestamp: lastRow.timestamp,
      replayUrl,
      steps,
      summary: `${sortedRows.length} events across ${Math.max(moduleCount, 1)} tracked surfaces`,
      user,
    };
  });

  const filteredSessions = sessions
    .filter((session) => matchesSessionQuery(session, parsedFilters.query))
    .filter((session) => !parsedFilters.frictionOnly || session.friction)
    .filter((session) => !parsedFilters.replayOnly || session.hasReplay)
    .filter((session) => !parsedFilters.liveOnly || session.user.isLive)
    .sort((left, right) => new Date(right.lastTimestamp).getTime() - new Date(left.lastTimestamp).getTime());

  const totalCount = filteredSessions.length;
  const pageStart = (parsedFilters.page - 1) * SESSION_V2_PAGE_SIZE;
  const paginatedSessions = filteredSessions.slice(pageStart, pageStart + SESSION_V2_PAGE_SIZE);
  const selectedSession = filteredSessions.find((session) => session.id === parsedFilters.selectedSessionId)
    ?? paginatedSessions[0]
    ?? null;

  return {
    funnels: funnels.slice(0, 2),
    page: parsedFilters.page,
    pageSize: SESSION_V2_PAGE_SIZE,
    selectedSession: selectedSession
      ? (() => {
          const { lastTimestamp, steps, ...session } = selectedSession;
          void lastTimestamp;
          void steps;
          return session;
        })()
      : null,
    sessions: paginatedSessions.map((session) => {
      const { lastTimestamp, steps, ...rest } = session;
      void lastTimestamp;
      void steps;
      return rest;
    }),
    totalCount,
  };
}

async function buildSessions(config: NonNullable<ReturnType<typeof getPostHogConfig>>, rows: EventRow[]) {
  const recordings = await loadSessionRecordings(config);
  const recordingMap = new Map(recordings.map((recording) => [recording.id, recording.replayUrl]));
  const rowsBySession = new Map<string, EventRow[]>();

  for (const row of rows) {
    if (!row.sessionId) {
      continue;
    }

    if (!rowsBySession.has(row.sessionId)) {
      rowsBySession.set(row.sessionId, []);
    }

    rowsBySession.get(row.sessionId)?.push(row);
  }

  const sessions = Array.from(rowsBySession.entries()).map(([sessionId, sessionRows]) => {
    const sortedRows = [...sessionRows].sort((left, right) => left.timestamp.localeCompare(right.timestamp));
    const firstRow = sortedRows[0];
    const lastRow = sortedRows[sortedRows.length - 1];
    const durationFromTime =
      new Date(lastRow.timestamp).getTime() - new Date(firstRow.timestamp).getTime();
    const durationMs = Math.max(
      durationFromTime,
      sortedRows.reduce((sum, row) => sum + (row.durationMs || 0), 0),
      0,
    );
    const health = buildSessionHealth(sortedRows, durationMs);
    const moduleSet = new Set(sortedRows.map((row) => row.moduleName).filter((value): value is string => Boolean(value)));
    const timeline = sortedRows.slice(0, 8).map((row, index) => ({
      id: `${sessionId}:${index}`,
      label: buildStepLabel(row),
      severity: row.eventName === "error_occurred" ? "critical" : health.friction && row.eventName === "ui_click" ? "warning" : "normal",
      timestamp: new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date(row.timestamp)),
    }));

    return {
      durationMs,
      entryPage: resolveEventPath(firstRow),
      eventCount: sortedRows.length,
      friction: health.friction,
      hasReplay: recordingMap.has(sessionId),
      healthScore: health.healthScore,
      id: sessionId,
      replayUrl: recordingMap.get(sessionId) ?? null,
      summary: `${sortedRows.length} events across ${Math.max(moduleSet.size, 1)} tracked surfaces`,
      timeline,
      userLabel: firstRow.userId ? `User ${firstRow.userId.slice(0, 8)}` : `Guest ${firstRow.actorId.slice(0, 8)}`,
    };
  });

  return sessions.sort((left, right) => right.id.localeCompare(left.id)).slice(0, 25);
}

async function buildQnaReport(admin: ReturnType<typeof createClient>, rows: EventRow[], dateRange: AnalyticsDateRange) {
  const [questionsQuery, repliesQuery, likesQuery, votesQuery] = await Promise.all([
    admin.from("qa_questions").select("id, author_id, created_at").gte("created_at", dateRange.from).lte("created_at", dateRange.to),
    admin.from("qa_replies").select("id, created_at").gte("created_at", dateRange.from).lte("created_at", dateRange.to),
    admin.from("qa_likes").select("id, created_at").gte("created_at", dateRange.from).lte("created_at", dateRange.to),
    admin.from("qa_poll_votes").select("id, created_at").gte("created_at", dateRange.from).lte("created_at", dateRange.to),
  ]);

  const questions = questionsQuery.data ?? [];
  const replies = repliesQuery.data ?? [];
  const likes = likesQuery.data ?? [];
  const votes = votesQuery.data ?? [];
  const qnaViewerActors = new Set(
    rows
      .filter((row) => getFeatureForRow(row) === "Q&A" && row.eventName === "qna_viewed")
      .map((row) => row.actorId),
  );

  const hourly = new Map<string, number>();
  for (const item of [...questions, ...replies, ...likes, ...votes]) {
    const createdAt = normalizeString(item.created_at);
    if (!createdAt) {
      continue;
    }

    const hourKey = createdAt.slice(0, 13);
    hourly.set(hourKey, (hourly.get(hourKey) ?? 0) + 1);
  }

  const hourlyActivity = Array.from(hourly.entries())
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([hourKey, interactions]) => ({
      hour: formatHourLabel(`${hourKey}:00:00Z`),
      interactions,
    }));

  const peakUsage = hourlyActivity.reduce(
    (best, row) => (row.interactions > best.interactions ? row : best),
    { hour: "00:00", interactions: 0 },
  );

  return {
    anonymousRatio: roundNumber(
      safeDivide(
        questions.filter((question) => !normalizeString(question.author_id)).length,
        Math.max(questions.length, 1),
      ),
      4,
    ),
    hourlyActivity,
    likes: likes.length,
    peakUsageHour: peakUsage.hour,
    questionsCreated: questions.length,
    repliesCreated: replies.length,
    viewers: qnaViewerActors.size,
    votes: votes.length,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  let requestBody: AnalyticsRequest | null = null;
  let compare = false;

  try {
    const access = await requireAdmin(req);
    if (access.error) {
      return access.error;
    }

    requestBody = (await req.json()) as AnalyticsRequest;

    if (isAnalyticsAdminActionRequest(requestBody)) {
      return jsonResponse(await clearTrackingData(access.db));
    }

    if (!requestBody?.report || !requestBody?.dateRange?.from || !requestBody?.dateRange?.to) {
      return jsonResponse({ error: "Invalid analytics request payload." }, 400);
    }

    // Temporary circuit breaker: compare doubles the HogQL workload and is currently the main trigger for 503s.
    compare = false;

    if (requestBody.report === "sessions_v2") {
      const [currentRows, config] = await Promise.all([
        loadSupabaseSessionEventRows(access.db, requestBody.dateRange, getAnalyticsTripId()),
        Promise.resolve(getPostHogConfig()),
      ]);

      return jsonResponse(
        configuredResponse(
          requestBody.report,
          requestBody.dateRange,
          compare,
          await buildSessionsV2(access.db, config, currentRows, requestBody.filters),
          currentRows.length === 0
            ? "Session Explorer V2 is reading from Supabase. No mirrored session events were found for the selected range."
            : null,
        ),
      );
    }

    const config = getPostHogConfig();
    if (!config) {
      return jsonResponse(
        notConfiguredResponse(
          requestBody.report,
          requestBody.dateRange,
          compare,
          "PostHog credentials are not configured for the analytics proxy.",
        ),
      );
    }

    const [currentRows, previousRows, metricConfigs] = await Promise.all([
      loadEventRows(config, requestBody.dateRange),
      compare ? loadEventRows(config, getPreviousRange(requestBody.dateRange)) : Promise.resolve([]),
      loadMetricConfigs(access.db),
    ]);

    const health = buildTrackingHealthSummary(currentRows, previousRows);
    const moduleInterest = computeFeatureInterestRows(
      currentRows,
      metricConfigs.feature_interest_weights ?? {},
    );

    if (requestBody.report === "overview") {
      const announcementTitleMap = await loadAnnouncementTitleMap(access.db, currentRows);
      const topContent = buildContentRows(currentRows, announcementTitleMap, metricConfigs.top_content_weights ?? {});
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          alerts: health.alerts,
          kpis: buildOverviewKpis(currentRows, previousRows, moduleInterest),
          moduleInterest,
          topContent: topContent.slice(0, 6),
          topPaths: buildPaths(currentRows).slice(0, 6),
          trend: buildTrend(currentRows),
        }),
      );
    }

    if (requestBody.report === "feature_interest") {
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          modules: moduleInterest,
        }),
      );
    }

    if (requestBody.report === "paths") {
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          paths: buildPaths(currentRows),
        }),
      );
    }

    if (requestBody.report === "funnels") {
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          funnels: await buildFunnels(access.db, currentRows),
        }),
      );
    }

    if (requestBody.report === "content_interest") {
      const announcementTitleMap = await loadAnnouncementTitleMap(access.db, currentRows);
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          content: buildContentRows(currentRows, announcementTitleMap, metricConfigs.top_content_weights ?? {}),
        }),
      );
    }

    if (requestBody.report === "qna_behavior") {
      return jsonResponse(
        configuredResponse(
          requestBody.report,
          requestBody.dateRange,
          compare,
          await buildQnaReport(access.db, currentRows, requestBody.dateRange),
        ),
      );
    }

    if (requestBody.report === "sessions") {
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          sessions: await buildSessions(config, currentRows),
        }),
      );
    }

    if (requestBody.report === "tracking_health") {
      return jsonResponse(
        configuredResponse(requestBody.report, requestBody.dateRange, compare, {
          summary: health.summary,
        }),
      );
    }

    return jsonResponse({ error: "Unsupported report requested." }, 400);
  } catch (error) {
    if (error instanceof PostHogRequestError && (error.status === 429 || error.status === 503)) {
      if (!isAnalyticsAdminActionRequest(requestBody) && requestBody?.report && requestBody?.dateRange?.from && requestBody?.dateRange?.to) {
        return jsonResponse(
          notConfiguredResponse(
            requestBody.report,
            requestBody.dateRange,
            compare,
            "PostHog is temporarily busy. Turn off compare or narrow the date range, then retry.",
          ),
        );
      }
    }

    console.error("[posthog-query]", error);
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : "Unexpected analytics proxy error.",
      },
      500,
    );
  }
});
