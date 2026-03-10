import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400"
};

function jsonResponse(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      "Cache-Control": "public, max-age=3600",
      "Content-Type": "application/json"
    }
  });
}

function extractMeta(html: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    const value = match?.[1]?.trim();

    if (value) {
      return value;
    }
  }

  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return jsonResponse({ error: "url is required" }, 400);
    }

    const parsedUrl = new URL(url);
    const response = await fetch(parsedUrl, {
      headers: {
        "User-Agent": "Amanotes Lijiang Trip Link Preview Bot/1.0"
      }
    });

    if (!response.ok) {
      return jsonResponse({ error: `Unable to fetch URL (${response.status})` }, 400);
    }

    const html = await response.text();
    const title =
      extractMeta(html, [
        /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["'][^>]*>/i,
        /<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["'][^>]*>/i,
        /<title[^>]*>([^<]+)<\/title>/i
      ]) ?? parsedUrl.hostname.replace(/^www\./, "");
    const description = extractMeta(html, [
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      /<meta[^>]+name=["']twitter:description["'][^>]+content=["']([^"']+)["'][^>]*>/i
    ]);
    const imageUrl = extractMeta(html, [
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["'][^>]*>/i,
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["'][^>]*>/i
    ]);
    const siteName =
      extractMeta(html, [
        /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["'][^>]*>/i
      ]) ?? parsedUrl.hostname.replace(/^www\./, "");

    return jsonResponse({
      description,
      imageUrl,
      siteName,
      title,
      url: parsedUrl.toString()
    });
  } catch (error) {
    console.error("[link-preview]", error);
    return jsonResponse({ error: "Unexpected link preview failure" }, 500);
  }
});
