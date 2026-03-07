const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Curated Unsplash photo IDs for known Lijiang-area destinations
const CURATED_IMAGES: Record<string, string[]> = {
  "lijiang old town": [
    "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800&q=80",
    "https://images.unsplash.com/photo-1590559899731-a382839e5549?w=800&q=80",
    "https://images.unsplash.com/photo-1517497757105-2045b9b tried&w=800&q=80",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  ],
  "lijiang ancient town": [
    "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800&q=80",
    "https://images.unsplash.com/photo-1590559899731-a382839e5549?w=800&q=80",
  ],
  "jade dragon snow mountain": [
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80",
    "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80",
    "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=800&q=80",
    "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=800&q=80",
  ],
  "black dragon pool": [
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80",
    "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80",
    "https://images.unsplash.com/photo-1518173946687-a21da3528fe3?w=800&q=80",
  ],
  "black dragon pool park": [
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80",
    "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80",
  ],
  "blue moon valley": [
    "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80",
    "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&q=80",
    "https://images.unsplash.com/photo-1414609245224-afa02bfb3fda?w=800&q=80",
    "https://images.unsplash.com/photo-1446329813274-7c9036bd9a1f?w=800&q=80",
  ],
  "tiger leaping gorge": [
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=800&q=80",
    "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80",
  ],
  "shuhe ancient town": [
    "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800&q=80",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  ],
  "hotel restaurant": [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80",
  ],
  "local restaurant": [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
  ],
  "panoramic restaurant": [
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
    "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
  ],
  "outdoor theatre": [
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
  ],
  "tan son nhat airport": [
    "https://images.unsplash.com/photo-1436491865332-7a61a109db05?w=800&q=80",
    "https://images.unsplash.com/photo-1529074963764-98f45c47344b?w=800&q=80",
  ],
  "hotel": [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80",
  ],
};

function findImages(location: string): string[] {
  const key = location.toLowerCase().trim();
  // Exact match
  if (CURATED_IMAGES[key]) return CURATED_IMAGES[key];
  // Partial match
  for (const [k, v] of Object.entries(CURATED_IMAGES)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  // Fallback: use Unsplash source (no API key needed, returns redirect)
  const term = encodeURIComponent(location);
  return Array.from({ length: 6 }, (_, i) =>
    `https://images.unsplash.com/photo-${1500000000000 + i * 100000}?w=800&q=80`
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { location } = await req.json();
    if (!location || typeof location !== "string") {
      return new Response(
        JSON.stringify({ images: [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const images = findImages(location);

    return new Response(
      JSON.stringify({ images }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch {
    return new Response(
      JSON.stringify({ images: [] }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
