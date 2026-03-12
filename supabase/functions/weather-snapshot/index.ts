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
    time?: number;
    temperature_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    is_day?: number;
  };
  hourly?: {
    time?: number[];
    temperature_2m?: number[];
    weather_code?: number[];
    wind_speed_10m?: number[];
    precipitation_probability?: number[];
    is_day?: number[];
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
      current: "temperature_2m,weather_code,wind_speed_10m,is_day",
      hourly: "temperature_2m,weather_code,precipitation_probability,wind_speed_10m,is_day",
      daily: "temperature_2m_min,temperature_2m_max,precipitation_probability_max",
      timezone: "Asia/Shanghai",
      forecast_days: "2",
      timeformat: "unixtime"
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
    const currentTimestampMs = payload.current?.time ? payload.current.time * 1000 : Date.now();
    const hourlyForecast = (payload.hourly?.time ?? [])
      .map((timestamp, index) => {
        const hourlyCode = payload.hourly?.weather_code?.[index] ?? 0;
        const hourlyInfo = WEATHER_CODE_MAP[hourlyCode] ?? {
          label: "Weather update",
          suggestion: "Check conditions before heading out"
        };

        return {
          time: new Date(timestamp * 1000).toISOString(),
          temperatureC: payload.hourly?.temperature_2m?.[index] ?? null,
          weatherCode: hourlyCode,
          weatherLabel: hourlyInfo.label,
          windSpeedKmh: payload.hourly?.wind_speed_10m?.[index] ?? null,
          precipitationProbability: payload.hourly?.precipitation_probability?.[index] ?? null,
          isDay: (payload.hourly?.is_day?.[index] ?? 1) === 1,
          suggestion: hourlyInfo.suggestion
        };
      })
      .filter((entry) => {
        const entryTime = Date.parse(entry.time);
        return Number.isFinite(entryTime) && entryTime >= currentTimestampMs - 60 * 60 * 1000 && entryTime <= currentTimestampMs + 36 * 60 * 60 * 1000;
      });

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
      updatedAt: payload.current?.time ? new Date(payload.current.time * 1000).toISOString() : new Date().toISOString(),
      hourlyForecast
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
