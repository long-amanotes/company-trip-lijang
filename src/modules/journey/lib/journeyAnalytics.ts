import { trackLegacyJourneyAdminInteraction } from "@/analytics/analytics-service";

export async function trackJourneyEvent(pagePath: string, event: string, metadata: Record<string, unknown> = {}) {
  void trackLegacyJourneyAdminInteraction(event, {
    click_target: pagePath,
    ...metadata,
  });
}
