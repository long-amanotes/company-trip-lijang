import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabaseClient } from "@/utility/supabase-client";
import type {
  AnalyticsClearTrackingResponse,
  AnalyticsReportPayloadMap,
  AnalyticsReportRequest,
  AnalyticsReportResponse,
} from "@/modules/admin/analytics/lib/types";

async function normalizeFunctionsError(error: unknown) {
  if (!(error instanceof FunctionsHttpError)) {
    return error;
  }

  let message = `Analytics request failed with status ${error.context.status}.`;

  try {
    const payload = await error.context.json() as { error?: string; message?: string } | null;
    message = payload?.error ?? payload?.message ?? message;
  } catch {
    // Keep the fallback status-based message when the function body is not JSON.
  }

  return new Error(message);
}

export async function fetchAnalyticsReport<T extends keyof AnalyticsReportPayloadMap>(
  request: AnalyticsReportRequest & { report: T },
) {
  const { data, error } = await supabaseClient.functions.invoke("posthog-query", {
    body: request,
  });

  if (error) {
    throw await normalizeFunctionsError(error);
  }

  return data as AnalyticsReportResponse<AnalyticsReportPayloadMap[T]>;
}

export async function clearAnalyticsTrackingData() {
  const { data, error } = await supabaseClient.functions.invoke("posthog-query", {
    body: {
      action: "clear_tracking_data",
    },
  });

  if (error) {
    throw await normalizeFunctionsError(error);
  }

  return data as AnalyticsClearTrackingResponse;
}
