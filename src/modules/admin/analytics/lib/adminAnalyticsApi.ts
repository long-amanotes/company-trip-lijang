import { supabaseClient } from "@/utility/supabase-client";
import type {
  AnalyticsReportPayloadMap,
  AnalyticsReportRequest,
  AnalyticsReportResponse,
} from "@/modules/admin/analytics/lib/types";

export async function fetchAnalyticsReport<T extends keyof AnalyticsReportPayloadMap>(
  request: AnalyticsReportRequest & { report: T },
) {
  const { data, error } = await supabaseClient.functions.invoke("posthog-query", {
    body: request,
  });

  if (error) {
    throw error;
  }

  return data as AnalyticsReportResponse<AnalyticsReportPayloadMap[T]>;
}

