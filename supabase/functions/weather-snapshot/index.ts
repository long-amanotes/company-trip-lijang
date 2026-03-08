import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Max-Age": "86400"
};

type WeatherCodeMap = {
  label: string;
  suggestion: string;
};

type OpenMeteoResponse = {
  current?: {
    time?: string;
    temperature_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  daily?: {
    temperature_2m_min?: number[];
    temperature_2m_max?: number[];
    precipitation_probability_max?: number[];
  };
};

const WEATHER_CODE_MAP: Record<number, WeatherCodeMap> = {
  0: { label: "Clear sky", suggestion: "Light outdoor weather" },
  1: { label: "Mainly clear", suggestion: "Light outdoor weather" },
  2: { label: "Partly cloudy", suggestion: "Light outdoor weather" },
  3: { label: "Overcast", suggestion: "Bring a light layer" },
  45: { label: "Fog", suggestion: "Visibility may be low" },
  48: { label: "Depositing rime fog", suggestion: "Visibility may be low" },
  51: { label: "Light drizzle", suggestion: "Chance of rain" },
  53: { label: "Moderate drizzle", suggestion: "Carry a compact umbrella" },
  55: { label: "Dense drizzle", suggestion: "Chance of rain" },
  56: { label: "Freezing drizzle", suggestion: "Bring a jacket" },
  57: { label: "Dense freezing drizzle", suggestion: "Bring a jacket" },
  61: { label: "Slight rain", suggestion: "Chance of rain" },
  63: { label: "Moderate rain", suggestion: "Carry a compact umbrella" },
  65: { label: "Heavy rain", suggestion: "Chance of rain" },
  66: { label: "Light freezing rain", suggestion: "Bring a jacket" },
  67: { label: "Heavy freezing rain", suggestion: "Bring a jacket" },
  71: { label: "Slight snow", suggestion: "Bring a jacket" },
  73: { label: "Moderate snow", suggestion: "Bring a jacket" },
  75: { label: "Heavy snow", suggestion: "Bring a jacket" },
  77: { label: "Snow grains", suggestion: "Bring a jacket" },
  80: { label: "Rain showers", suggestion: "Carry a compact umbrella" },
  81: { label: "Rain showers", suggestion: "Carry a compact umbrella" },
  82: { label: "Heavy rain showers", suggestion: "Carry a compact umbrella" },
  85: { label: "Snow showers", suggestion: "Bring a jacket" },
  86: { label: "Heavy snow showers", suggestion: "Bring a jacket" },
  95: { label: "Thunderstorm", suggestion: "Indoor-friendly weather" },
  96: { label: "Thunderstorm with hail", suggestion: "Indoor-friendly weather" },
  99: { label: "Thunderstorm with hail", suggestion: "Indoor-friendly weather" }
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const {
      latitude = 26.8721,
      longitude = 100.2389,
      locationLabel = "Lijiang"
    } = await req.json().catch(() => ({
      latitude: 26.8721,
      longitude: 100.2389,
      locationLabel: "Lijiang"
    }));

    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: "temperature_2m,weather_code,wind_speed_10m",
      daily: "temperature_2m_min,temperature_2m_max,precipitation_probability_max",
      timezone: "Asia/Shanghai",
      forecast_days: "1"
    });

    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);

    if (!response.ok) {
      const details = await response.text();
      return new Response(JSON.stringify({ error: details }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const payload = (await response.json()) as OpenMeteoResponse;
    const weatherCode = payload.current?.weather_code ?? 0;
    const weatherInfo = WEATHER_CODE_MAP[weatherCode] ?? {
      label: "Weather update",
      suggestion: "Check conditions before heading out"
    };

    const normalized = {
      locationLabel,
      temperatureC: payload.current?.temperature_2m ?? 0,
      weatherCode,
      weatherLabel: weatherInfo.label,
      windSpeedKmh: payload.current?.wind_speed_10m ?? null,
      tempMinC: payload.daily?.temperature_2m_min?.[0] ?? null,
      tempMaxC: payload.daily?.temperature_2m_max?.[0] ?? null,
      precipitationProbabilityMax: payload.daily?.precipitation_probability_max?.[0] ?? null,
      suggestion: weatherInfo.suggestion,
      updatedAt: payload.current?.time ?? new Date().toISOString()
    };

    return new Response(JSON.stringify(normalized), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=900, s-maxage=900, stale-while-revalidate=900"
      }
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unexpected weather-snapshot error"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
