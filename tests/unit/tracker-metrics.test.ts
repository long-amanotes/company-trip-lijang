import { describe, expect, it } from "vitest";
import {
  getMostRecentActivityTimestamp,
  hasCompletedDocuments,
  isCompletedDocumentStatus,
  shouldCountTrackerPageView,
} from "@/modules/admin/operations/tracker/lib/tracker-metrics";

describe("tracker metrics helpers", () => {
  it("treats imported uppercase document statuses as complete", () => {
    expect(isCompletedDocumentStatus("SUBMITTED")).toBe(true);
    expect(isCompletedDocumentStatus("APPROVED")).toBe(true);
    expect(isCompletedDocumentStatus("Not Required")).toBe(true);
  });

  it("accepts ready as a completed document status", () => {
    expect(hasCompletedDocuments("READY", "submitted", "COMPLETE")).toBe(true);
  });

  it("rejects incomplete document statuses", () => {
    expect(isCompletedDocumentStatus("in progress")).toBe(false);
    expect(hasCompletedDocuments("submitted", "pending", "submitted")).toBe(false);
  });

  it("counts legacy and seeded page views but excludes analytics session rows", () => {
    expect(shouldCountTrackerPageView(null)).toBe(true);
    expect(shouldCountTrackerPageView({ source: "posthog_mirror" })).toBe(true);
    expect(shouldCountTrackerPageView({ source: "desktop-web" })).toBe(true);
    expect(shouldCountTrackerPageView({ source: "session_explorer_v2" })).toBe(false);
  });

  it("picks the most recent activity timestamp across sources", () => {
    expect(
      getMostRecentActivityTimestamp("2026-03-10T10:00:00.000Z", "2026-03-10T12:00:00.000Z"),
    ).toBe("2026-03-10T12:00:00.000Z");
    expect(
      getMostRecentActivityTimestamp("invalid", "2026-03-10T09:00:00.000Z"),
    ).toBe("2026-03-10T09:00:00.000Z");
    expect(getMostRecentActivityTimestamp(null, undefined)).toBe(null);
  });
});
