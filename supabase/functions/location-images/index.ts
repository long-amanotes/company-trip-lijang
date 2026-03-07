import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Max-Age": "86400"
};

type UnsplashUser = {
  name?: string;
  links?: {
    html?: string;
  };
};

type UnsplashResult = {
  id: string;
  urls?: {
    regular?: string;
    thumb?: string;
  };
  user?: UnsplashUser;
};

type UnsplashSearchPayload = {
  results?: UnsplashResult[];
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { location = "Lijiang" } = await req.json().catch(() => ({ location: "Lijiang" }));

    const unsplashKey = Deno.env.get("UNSPLASH_ACCESS_KEY");
    if (!unsplashKey) {
      return new Response(JSON.stringify({ images: [], fallback: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const query = encodeURIComponent(`${location} landscape`);
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${query}&orientation=landscape&per_page=8`,
      {
        headers: {
          Authorization: `Client-ID ${unsplashKey}`
        }
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return new Response(JSON.stringify({ error: errText }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const payload = (await response.json()) as UnsplashSearchPayload;
    const images = (payload.results ?? []).map((item) => ({
      id: item.id,
      regular: item.urls?.regular,
      thumb: item.urls?.thumb,
      photographer: item.user?.name,
      photographerUrl: item.user?.links?.html
    }));

    return new Response(JSON.stringify({ images, fallback: false }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected location-images error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
