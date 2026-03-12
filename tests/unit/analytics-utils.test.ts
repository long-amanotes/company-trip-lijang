import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearAnalyticsSession,
  clearAnonymousId,
  ensureAnalyticsSession,
  inferRouteContext,
  readConsentState,
  sanitizeAnalyticsProperties,
  shouldDedupeEvent,
} from "@/analytics/analytics-utils";

describe("analytics utils", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearAnalyticsSession();
    clearAnonymousId();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("requires consent by default in regulated regions", () => {
    vi.stubEnv("VITE_ANALYTICS_FORCE_REGION", "GB");

    expect(readConsentState()).toBe("pending");
  });

  it("defaults to granted outside regulated regions", () => {
    vi.stubEnv("VITE_ANALYTICS_FORCE_REGION", "US");

    expect(readConsentState()).toBe("granted");
  });

  it("sanitizes sensitive properties", () => {
    const sanitized = sanitizeAnalyticsProperties({
      click_target: "profile_hotline_call",
      email: "traveler@example.com",
      nested: {
        passport_number: "P123456",
        safe_value: "journey",
      },
      notes: "private traveler note",
    });

    expect(sanitized.click_target).toBe("profile_hotline_call");
    expect("email" in sanitized).toBe(false);
    expect("notes" in sanitized).toBe(false);
    expect(sanitized.nested).toEqual({ safe_value: "journey" });
  });

  it("reuses the current session until timeout and rotates after timeout", () => {
    const first = ensureAnalyticsSession(1_000);
    const second = ensureAnalyticsSession(2_000);
    const rotated = ensureAnalyticsSession(1_000 + 31 * 60 * 1000);

    expect(first.isNew).toBe(true);
    expect(second.isNew).toBe(false);
    expect(second.session.id).toBe(first.session.id);
    expect(rotated.isNew).toBe(true);
    expect(rotated.session.id).not.toBe(first.session.id);
  });

  it("dedupes repeated events with the same key inside the ttl", () => {
    const dedupeKey = `analytics-test:${crypto.randomUUID()}`;

    expect(shouldDedupeEvent(dedupeKey, 1_000)).toBe(false);
    expect(shouldDedupeEvent(dedupeKey, 1_100)).toBe(true);
    expect(shouldDedupeEvent(dedupeKey, 4_000)).toBe(false);
  });

  it("maps admin analytics routes to the analytics module context", () => {
    expect(inferRouteContext("/admin/analytics/sessions")).toEqual({
      moduleName: "admin_analytics",
      pageName: "session_explorer",
      screenName: "session_explorer",
    });

    expect(inferRouteContext("/admin/analytics/sessions-v2?range=24h")).toEqual({
      moduleName: "admin_analytics",
      pageName: "session_explorer_v2",
      screenName: "session_explorer_v2",
    });
  });

  it("maps qna detail routes to the qna detail context", () => {
    expect(inferRouteContext("/qna/question-123")).toEqual({
      moduleName: "qna",
      pageName: "qna_detail",
      screenName: "qna_detail",
    });
  });

  it("maps weather routes to the weather module context", () => {
    expect(inferRouteContext("/weather?stop=jade-dragon")).toEqual({
      moduleName: "weather",
      pageName: "weather",
      screenName: "weather",
    });
  });
});
