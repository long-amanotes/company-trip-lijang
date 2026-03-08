import { supabaseClient } from "@/utility/supabase-client";

export async function trackJourneyEvent(pagePath: string, event: string, metadata: Record<string, unknown> = {}) {
  try {
    const { data } = await supabaseClient.auth.getUser();
    await supabaseClient.from("page_views").insert({
      user_id: data.user?.id ?? null,
      page_path: pagePath,
      metadata: {
        event,
        ...metadata,
      },
    });
  } catch {
    // Analytics must not block the Journey experience.
  }
}
