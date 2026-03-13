type AnalyticsServiceModule = typeof import("@/analytics/analytics-service");

let analyticsServicePromise: Promise<AnalyticsServiceModule> | null = null;

export function loadAnalyticsService() {
  if (!analyticsServicePromise) {
    analyticsServicePromise = import("@/analytics/analytics-service");
  }

  return analyticsServicePromise;
}
