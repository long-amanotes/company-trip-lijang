import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

const sensitiveKeyFragments = [
  "admin_note",
  "admin_notes",
  "content",
  "document_body",
  "document_content",
  "email",
  "government",
  "html",
  "markdown",
  "note",
  "passport",
  "phone",
  "private_note",
  "question_text",
  "reply_text",
];

type TruthEventRequest = {
  context?: Record<string, unknown>;
  dedupeKey?: string | null;
  event: string;
  recordId: string;
  recordType: string;
};

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Cache-Control": "no-store", "Content-Type": "application/json" },
  });
}

function normalizeString(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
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
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .map(([nestedKey, nestedValue]) => [nestedKey, sanitizeValue(nestedKey, nestedValue)] as const)
        .filter((entry) => entry[1] !== undefined),
    );
  }

  return undefined;
}

function sanitizeContext(context: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(context)
      .map(([key, value]) => [key, sanitizeValue(key, value)] as const)
      .filter((entry) => entry[1] !== undefined),
  );
}

function getIngestionHost() {
  const explicitHost = normalizeString(Deno.env.get("POSTHOG_CAPTURE_HOST"));
  if (explicitHost) {
    return explicitHost.replace(/\/$/, "");
  }

  const uiHost = (normalizeString(Deno.env.get("POSTHOG_HOST")) || "https://us.posthog.com").replace(/\/$/, "");
  if (uiHost.includes("us.posthog.com")) {
    return uiHost.replace("us.posthog.com", "us.i.posthog.com");
  }

  if (uiHost.includes("eu.posthog.com")) {
    return uiHost.replace("eu.posthog.com", "eu.i.posthog.com");
  }

  return uiHost;
}

async function requireAuthenticatedUser(req: Request) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const authHeader = req.headers.get("Authorization");

  if (!supabaseUrl || !anonKey || !authHeader) {
    return { error: jsonResponse({ error: "Missing Supabase auth configuration." }, 401) };
  }

  const client = createClient(supabaseUrl, anonKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
  });

  const { data, error } = await client.auth.getUser();
  if (error || !data.user) {
    return { error: jsonResponse({ error: "Unauthorized." }, 401) };
  }

  return { user: data.user };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const access = await requireAuthenticatedUser(req);
    if (access.error) {
      return access.error;
    }

    const body = (await req.json()) as TruthEventRequest;
    const event = normalizeString(body?.event);
    const recordId = normalizeString(body?.recordId);
    const recordType = normalizeString(body?.recordType);
    const context = sanitizeContext(body?.context ?? {});

    if (!event || !recordId || !recordType) {
      return jsonResponse({ error: "event, recordId, and recordType are required." }, 400);
    }

    const projectApiKey = normalizeString(Deno.env.get("POSTHOG_PROJECT_API_KEY"));
    if (!projectApiKey) {
      return jsonResponse({
        accepted: false,
        reason: "POSTHOG_PROJECT_API_KEY is not configured.",
        skipped: true,
      });
    }

    const distinctId =
      normalizeString(context.user_id) ||
      access.user.id ||
      normalizeString(context.anonymous_id) ||
      `truth:${recordType}:${recordId}`;

    const payload = {
      api_key: projectApiKey,
      distinct_id: distinctId,
      event,
      properties: {
        ...context,
        $insert_id: normalizeString(body.dedupeKey) || `${event}:${recordType}:${recordId}`,
        dedupe_key: normalizeString(body.dedupeKey) || `${event}:${recordType}:${recordId}`,
        event_name: event,
        record_id: recordId,
        record_type: recordType,
        source: "server_truth",
        timestamp: new Date().toISOString(),
        trip_id: normalizeString(context.trip_id) || Deno.env.get("POSTHOG_TRIP_ID") || "lijiang-2026",
        user_id: normalizeString(context.user_id) || access.user.id,
      },
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(`${getIngestionHost()}/i/v0/e/`, {
      body: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      const errorText = await response.text();
      return jsonResponse(
        {
          accepted: false,
          error: errorText,
        },
        502,
      );
    }

    return jsonResponse({
      accepted: true,
      dedupeKey: payload.properties.dedupe_key,
      event,
      recordId,
      recordType,
    });
  } catch (error) {
    console.error("[analytics-truth-event]", error);
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : "Unexpected analytics truth event error.",
      },
      500,
    );
  }
});
