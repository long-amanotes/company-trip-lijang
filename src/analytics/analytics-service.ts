import type { AppIdentity } from "@/types/app";
import type { TablesInsert } from "@/types/database";
import { supabaseClient } from "@/utility/supabase-client";
import type {
  AnalyticsContentKind,
  AnalyticsConsentState,
  AnalyticsEventName,
  AnalyticsEventPayloadMap,
  AnalyticsRole,
} from "@/analytics/analytics-events";
import { getSchemaEntry } from "@/analytics/tracking-schema";
import {
  buildBaseAnalyticsProps,
  clearAnalyticsSession,
  clearAnonymousId,
  ensureAnalyticsSession,
  getOrCreateAnonymousId,
  hasRequiredProperties,
  inferRouteContext,
  isConsentRequiredByRegion,
  readAnalyticsSession,
  readConsentState,
  sanitizeAnalyticsProperties,
  shouldDedupeEvent,
  syncAttribution,
  updateSessionPath,
  writeConsentState,
} from "@/analytics/analytics-utils";
import { getPostHogClient, initPostHog } from "@/analytics/posthog";

type AnalyticsIdentity = {
  email?: string | null;
  role: AnalyticsRole;
  userId: string | null;
};

type CaptureOptions = {
  allowWhenDenied?: boolean;
  dedupeKey?: string;
};

let currentIdentity: AnalyticsIdentity = {
  role: "guest",
  userId: null,
};

const sessionExplorerV2EventNames = new Set<AnalyticsEventName>([
  "session_start",
  "session_end",
  "login_started",
  "login_succeeded",
  "logout_clicked",
  "page_view",
  "ui_click",
  "error_occurred",
  "home_viewed",
  "module_viewed",
  "path_step_recorded",
  "announcement_opened",
  "flights_viewed",
  "flight_detail_opened",
  "seat_map_opened",
  "route_map_interacted",
  "schedule_viewed",
  "activity_card_opened",
  "activity_detail_opened",
  "location_image_opened",
  "hotline_clicked_from_schedule",
  "qna_viewed",
  "question_created",
  "info_viewed",
  "guide_section_expanded",
  "external_link_clicked",
  "profile_viewed",
  "profile_assignment_viewed",
  "flight_assignment_viewed",
  "hotel_assignment_viewed",
  "passport_status_viewed",
  "scroll_depth_reached",
  "page_section_viewed",
]);

function isAnalyticsCaptureEnabled() {
  return import.meta.env.VITE_ANALYTICS_ENABLED !== "false";
}

function readAnalyticsString(properties: Record<string, unknown>, key: string) {
  const value = properties[key];
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function readAnalyticsNumber(properties: Record<string, unknown>, key: string) {
  const value = properties[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function buildSessionExplorerV2Insert(
  eventName: AnalyticsEventName,
  properties: Record<string, unknown>,
): TablesInsert<"page_views"> | null {
  if (!sessionExplorerV2EventNames.has(eventName) || !currentIdentity.userId) {
    return null;
  }

  const sessionId = readAnalyticsString(properties, "session_id");
  const pagePath = readAnalyticsString(properties, "page_path") || `${window.location.pathname}${window.location.search}`;
  const viewedAt = readAnalyticsString(properties, "timestamp") || new Date().toISOString();
  if (!sessionId || !pagePath) {
    return null;
  }

  return {
    metadata: {
      activity_id: readAnalyticsString(properties, "activity_id"),
      announcement_id: readAnalyticsString(properties, "announcement_id"),
      anonymous_id: readAnalyticsString(properties, "anonymous_id"),
      app_version: readAnalyticsString(properties, "app_version"),
      browser: readAnalyticsString(properties, "browser"),
      build_env: readAnalyticsString(properties, "build_env"),
      click_target: readAnalyticsString(properties, "click_target"),
      content_block_id: readAnalyticsString(properties, "content_block_id"),
      content_block_title: readAnalyticsString(properties, "content_block_title"),
      content_id: readAnalyticsString(properties, "content_id"),
      content_kind: readAnalyticsString(properties, "content_kind") as AnalyticsContentKind | null,
      cta_name: readAnalyticsString(properties, "cta_name"),
      destination_tab: readAnalyticsString(properties, "destination_tab"),
      device_type: readAnalyticsString(properties, "device_type"),
      duration_ms: readAnalyticsNumber(properties, "duration_ms"),
      error_code: readAnalyticsString(properties, "error_code"),
      error_type: readAnalyticsString(properties, "error_type"),
      event_name: eventName,
      feature_name: readAnalyticsString(properties, "feature_name"),
      flight_id: readAnalyticsString(properties, "flight_id"),
      interaction_type: readAnalyticsString(properties, "interaction_type"),
      locale: readAnalyticsString(properties, "locale"),
      module_name: readAnalyticsString(properties, "module_name"),
      os: readAnalyticsString(properties, "os"),
      page_name: readAnalyticsString(properties, "page_name"),
      page_path: pagePath,
      poll_id: readAnalyticsString(properties, "poll_id"),
      question_id: readAnalyticsString(properties, "question_id"),
      role: readAnalyticsString(properties, "role"),
      route_id: readAnalyticsString(properties, "route_id"),
      screen_name: readAnalyticsString(properties, "screen_name"),
      scroll_bucket: readAnalyticsNumber(properties, "scroll_bucket"),
      section_key: readAnalyticsString(properties, "section_key"),
      session_id: sessionId,
      source: "session_explorer_v2",
      source_tab: readAnalyticsString(properties, "source_tab"),
      timestamp: viewedAt,
      timezone: readAnalyticsString(properties, "timezone"),
      trip_id: readAnalyticsString(properties, "trip_id"),
    },
    page_path: pagePath,
    user_id: currentIdentity.userId,
    viewed_at: viewedAt,
  };
}

async function mirrorSessionExplorerV2Event(eventName: AnalyticsEventName, properties: Record<string, unknown>) {
  const payload = buildSessionExplorerV2Insert(eventName, properties);
  if (!payload) {
    return;
  }

  const { error } = await supabaseClient.from("page_views").insert(payload);
  if (error && import.meta.env.DEV) {
    console.warn("[analytics] failed to mirror session event", eventName, error.message);
  }
}

function canCaptureEvent(eventName: AnalyticsEventName, consentState = readConsentState(), allowWhenDenied = false) {
  if (!isAnalyticsCaptureEnabled()) {
    return false;
  }

  if (allowWhenDenied) {
    return true;
  }

  if (eventName === "consent_updated") {
    return consentState === "granted";
  }

  if (!isConsentRequiredByRegion()) {
    return consentState !== "denied";
  }

  return consentState === "granted";
}

function mirrorLegacyPageView(properties: Record<string, unknown>) {
  const pagePath = typeof properties.page_path === "string"
    ? properties.page_path
    : `${window.location.pathname}${window.location.search}`;
  const metadata = {
    anonymous_id: typeof properties.anonymous_id === "string" ? properties.anonymous_id : null,
    event: typeof properties.event_name === "string" ? properties.event_name : "page_view",
    module_name: typeof properties.module_name === "string" ? properties.module_name : null,
    session_id: typeof properties.session_id === "string" ? properties.session_id : null,
    source: "posthog_mirror",
  };

  void supabaseClient.from("page_views").insert({
    metadata,
    page_path: pagePath,
    user_id: currentIdentity.userId,
  });
}

function buildProperties<T extends AnalyticsEventName>(
  eventName: T,
  payload: AnalyticsEventPayloadMap[T],
) {
  const pagePath = `${window.location.pathname}${window.location.search}`;
  const base = buildBaseAnalyticsProps(eventName, currentIdentity.role, currentIdentity.userId, pagePath);
  return sanitizeAnalyticsProperties({
    ...base,
    ...payload,
  });
}

export function initAnalyticsService() {
  syncAttribution(window.location.search);
  initPostHog({
    captureEnabled: isAnalyticsCaptureEnabled() && Boolean(import.meta.env.VITE_POSTHOG_KEY),
    consentGranted: readConsentState() === "granted",
    beforeSend(_eventName, properties) {
      return sanitizeAnalyticsProperties(properties);
    },
  });
}

export function setAnalyticsConsent(state: AnalyticsConsentState) {
  const previousState = readConsentState();
  writeConsentState(state);

  const client = getPostHogClient();
  if (state === "granted") {
    client.opt_in_capturing();
    void captureAnalyticsEvent("consent_updated", {
      consent_state: "granted",
      interaction_type: previousState,
    }, { allowWhenDenied: true });
    return;
  }

  if (previousState === "granted") {
    void captureAnalyticsEvent("consent_updated", {
      consent_state: state,
      interaction_type: previousState,
    }, { allowWhenDenied: true });
  }

  client.opt_out_capturing();
}

export function getAnalyticsConsentState() {
  return readConsentState();
}

export async function identifyAnalyticsUser(identity: AppIdentity) {
  currentIdentity = {
    email: identity.email,
    role: identity.role,
    userId: identity.id,
  };

  const client = getPostHogClient();
  const anonymousId = getOrCreateAnonymousId();
  const aliasKey = `alias:${anonymousId}:${identity.id}`;

  if (!shouldDedupeEvent(aliasKey, Date.now(), 10_000)) {
    try {
      client.alias?.(identity.id, anonymousId);
    } catch {
      // Alias support varies by SDK version and should not block identify.
    }
  }

  client.identify(identity.id, {
    anonymous_id: anonymousId,
    email: identity.email || null,
    role: identity.role,
    trip_id: import.meta.env.VITE_TRIP_ID || "lijiang-2026",
  });
}

export function setAnalyticsGuestIdentity() {
  currentIdentity = {
    role: "guest",
    userId: null,
  };
}

export function resetAnalyticsIdentity() {
  currentIdentity = {
    role: "guest",
    userId: null,
  };

  clearAnalyticsSession();
  clearAnonymousId();
  getPostHogClient().reset();
}

export async function captureAnalyticsEvent<T extends AnalyticsEventName>(
  eventName: T,
  payload = {} as AnalyticsEventPayloadMap[T],
  options: CaptureOptions = {},
) {
  const now = Date.now();
  ensureAnalyticsSession(now);

  if (options.dedupeKey && shouldDedupeEvent(options.dedupeKey, now)) {
    return;
  }

  const consentState = readConsentState();
  if (!canCaptureEvent(eventName, consentState, options.allowWhenDenied)) {
    return;
  }

  const properties = buildProperties(eventName, payload);
  const schema = getSchemaEntry(eventName);

  if (!hasRequiredProperties(schema.requiredProperties, properties)) {
    if (import.meta.env.DEV) {
      console.warn("[analytics] missing required properties", eventName, schema.requiredProperties, properties);
    }
    return;
  }

  getPostHogClient().capture(eventName, properties);
  void mirrorSessionExplorerV2Event(eventName, properties);

  if (eventName === "page_view") {
    mirrorLegacyPageView(properties);
  }
}

export async function captureRoutePageView(
  pathname: string,
  previousPath: string | null,
  durationMs: number | null,
  navigationId?: string,
) {
  const routeContext = inferRouteContext(pathname);
  const previousRouteContext = previousPath ? inferRouteContext(previousPath) : null;
  const navigationKey = navigationId || pathname;

  await captureAnalyticsEvent("page_view", {
    destination_tab: routeContext.moduleName,
    duration_ms: durationMs,
    feature_name: "route_navigation",
    source_tab: previousRouteContext?.moduleName ?? null,
  }, { dedupeKey: `page_view:${navigationKey}` });

  await captureAnalyticsEvent("module_viewed", {
    destination_tab: routeContext.moduleName,
    interaction_type: "route_navigation",
    module_name: routeContext.moduleName,
    source_tab: previousRouteContext?.moduleName ?? null,
  }, { dedupeKey: `module_viewed:${navigationKey}` });

  if (previousPath) {
    await captureAnalyticsEvent("path_step_recorded", {
      destination_tab: routeContext.moduleName,
      duration_ms: durationMs,
      feature_name: "route_navigation",
      interaction_type: "route_transition",
      source_tab: previousRouteContext?.moduleName ?? null,
    }, { dedupeKey: `path_step:${previousPath}:${pathname}:${navigationKey}` });
  }

  updateSessionPath(pathname);
}

export function captureSessionStartIfNeeded(pathname: string) {
  const { isNew, session } = ensureAnalyticsSession();
  if (!isNew) {
    return;
  }

  void captureAnalyticsEvent("session_start", {
    destination_tab: inferRouteContext(pathname).moduleName,
    interaction_type: "tab_open",
  }, { dedupeKey: `session_start:${session.id}` });
}

export function captureSessionEnd() {
  const session = readAnalyticsSession();
  if (!session) {
    return;
  }

  void captureAnalyticsEvent("session_end", {
    duration_ms: Math.max(Date.now() - session.startedAt, 0),
  }, { dedupeKey: `session_end:${session.id}` });
}

export function captureError(error: unknown) {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  const errorCode =
    error instanceof Error && "code" in error && typeof error.code === "string"
      ? error.code
      : null;

  void captureAnalyticsEvent("error_occurred", {
    error_code: errorCode,
    error_type: errorName,
  }, { dedupeKey: `error:${errorName}:${errorCode ?? "unknown"}` });
}

export function trackUiClick(payload: AnalyticsEventPayloadMap["ui_click"]) {
  return captureAnalyticsEvent("ui_click", payload);
}

export function trackHomeViewed() {
  return captureAnalyticsEvent("home_viewed", {});
}

export function trackFlightsViewed(payload: AnalyticsEventPayloadMap["flights_viewed"] = {}) {
  return captureAnalyticsEvent("flights_viewed", payload);
}

export function trackFlightDetailOpened(flightId: string) {
  return captureAnalyticsEvent("flight_detail_opened", { flight_id: flightId });
}

export function trackSeatMapOpened(flightId: string) {
  return captureAnalyticsEvent("seat_map_opened", { cta_name: "seat_map", flight_id: flightId });
}

export function trackScheduleActivityOpened(activityId: string) {
  return captureAnalyticsEvent("activity_card_opened", { activity_id: activityId });
}

export function trackScheduleActivityDetailOpened(activityId: string) {
  return captureAnalyticsEvent("activity_detail_opened", { activity_id: activityId });
}

export function trackScheduleViewed(payload: AnalyticsEventPayloadMap["schedule_viewed"] = {}) {
  return captureAnalyticsEvent("schedule_viewed", payload);
}

export function trackRouteMapInteracted(payload: AnalyticsEventPayloadMap["route_map_interacted"] = {}) {
  return captureAnalyticsEvent("route_map_interacted", payload);
}

export function trackLocationImageOpened(activityId?: string | null) {
  return captureAnalyticsEvent("location_image_opened", { activity_id: activityId ?? null });
}

export function trackHotlineClickedFromSchedule(payload: { click_target?: string | null; cta_name?: string | null } = {}) {
  return captureAnalyticsEvent("hotline_clicked_from_schedule", payload);
}

export function trackQnaViewed() {
  return captureAnalyticsEvent("qna_viewed", {});
}

export function trackQuestionCreated(questionId: string) {
  return captureAnalyticsEvent("question_created", { question_id: questionId });
}

export function trackPollViewed(pollId: string) {
  return captureAnalyticsEvent("poll_viewed", { poll_id: pollId });
}

export function trackPollVoted(pollId: string) {
  return captureAnalyticsEvent("poll_voted", { poll_id: pollId });
}

export function trackInfoViewed() {
  return captureAnalyticsEvent("info_viewed", {});
}

export function trackGuideSectionExpanded(contentBlockId: string, contentBlockTitle: string) {
  return captureAnalyticsEvent("guide_section_expanded", {
    content_block_id: contentBlockId,
    content_block_title: contentBlockTitle,
  });
}

export function trackExternalLinkClicked(clickTarget: string, ctaName: string) {
  return captureAnalyticsEvent("external_link_clicked", {
    click_target: clickTarget,
    cta_name: ctaName,
  });
}

export function trackAnnouncementOpened(announcementId: string, source: string) {
  return captureAnalyticsEvent("announcement_opened", {
    announcement_id: announcementId,
    click_target: source,
  });
}

export function trackProfileViewed() {
  return captureAnalyticsEvent("profile_viewed", {});
}

export function trackProfileAssignmentViewed(type: "flight" | "hotel" | "profile") {
  if (type === "flight") {
    return captureAnalyticsEvent("flight_assignment_viewed", {});
  }

  if (type === "hotel") {
    return captureAnalyticsEvent("hotel_assignment_viewed", {});
  }

  return captureAnalyticsEvent("profile_assignment_viewed", {});
}

export function trackPassportStatusViewed() {
  return captureAnalyticsEvent("passport_status_viewed", {});
}

export function trackAdminAnalyticsDashboardViewed() {
  return captureAnalyticsEvent("analytics_dashboard_viewed", {});
}

export function trackAnalyticsFilterApplied(interactionType: string) {
  return captureAnalyticsEvent("analytics_filter_applied", { interaction_type: interactionType });
}

export function trackAdminInsightCardOpened(cardKey: string) {
  return captureAnalyticsEvent("insight_card_opened", { click_target: cardKey, feature_name: "analytics_insight" });
}

export function trackPathNodeSelected(nodeKey: string) {
  return captureAnalyticsEvent("path_node_selected", { click_target: nodeKey });
}

export function trackFunnelSelected(funnelKey: string) {
  return captureAnalyticsEvent("funnel_selected", { click_target: funnelKey });
}

export function trackReplayOpened(sessionId: string) {
  return captureAnalyticsEvent("replay_opened", { click_target: sessionId, cta_name: "open_replay" });
}

export function trackTrackingHealthViewed() {
  return captureAnalyticsEvent("tracking_health_viewed", {});
}

export function trackContentOpen(payload: {
  clickTarget: string;
  contentId: string;
  contentKind: AnalyticsContentKind;
  ctaName?: string | null;
}) {
  return captureAnalyticsEvent("ui_click", {
    click_target: payload.clickTarget,
    content_id: payload.contentId,
    content_kind: payload.contentKind,
    cta_name: payload.ctaName ?? "open_content",
    feature_name: "content_navigation",
    interaction_type: "open_content",
  });
}

export function trackScrollDepthReached(payload: {
  contentId?: string | null;
  contentKind?: AnalyticsContentKind | null;
  scrollBucket: number;
}) {
  return captureAnalyticsEvent("scroll_depth_reached", {
    content_id: payload.contentId ?? null,
    content_kind: payload.contentKind ?? null,
    scroll_bucket: payload.scrollBucket,
  });
}

export function trackPageSectionViewed(payload: {
  sectionKey: string;
  contentId?: string | null;
  contentKind?: AnalyticsContentKind | null;
}) {
  return captureAnalyticsEvent("page_section_viewed", {
    content_id: payload.contentId ?? null,
    content_kind: payload.contentKind ?? null,
    section_key: payload.sectionKey,
  });
}

export function trackLegacyJourneyAdminInteraction(action: string, metadata: Record<string, unknown> = {}) {
  return captureAnalyticsEvent("ui_click", {
    click_target: action,
    feature_name: "journey_composer",
    interaction_type: action,
    ...metadata,
  });
}

export async function refreshAnalyticsIdentityFromSession() {
  const { data } = await supabaseClient.auth.getUser();
  const user = data.user;

  if (!user) {
    setAnalyticsGuestIdentity();
    return;
  }

  const { data: roleData } = await supabaseClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  currentIdentity = {
    email: user.email ?? null,
    role: ((roleData as { role?: AnalyticsRole } | null)?.role ?? "user") as AnalyticsRole,
    userId: user.id,
  };
}
