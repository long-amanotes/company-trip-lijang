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
  utc_offset_seconds?: number;
  current?: {
    apparent_temperature?: number;
    precipitation?: number;
    relative_humidity_2m?: number;
    surface_pressure?: number;
    time?: number;
    temperature_2m?: number;
    visibility?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    is_day?: number;
  };
  hourly?: {
    apparent_temperature?: number[];
    precipitation?: number[];
    relative_humidity_2m?: number[];
    surface_pressure?: number[];
    time?: number[];
    temperature_2m?: number[];
    visibility?: number[];
    weather_code?: number[];
    wind_speed_10m?: number[];
    precipitation_probability?: number[];
    is_day?: number[];
  };
  daily?: {
    apparent_temperature_min?: number[];
    apparent_temperature_max?: number[];
    precipitation_sum?: number[];
    sunrise?: number[];
    sunset?: number[];
    time?: number[];
    temperature_2m_min?: number[];
    temperature_2m_max?: number[];
    uv_index_max?: number[];
    weather_code?: number[];
    precipitation_probability_max?: number[];
    wind_speed_10m_max?: number[];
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
      current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,surface_pressure,visibility,is_day",
      hourly: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,precipitation_probability,wind_speed_10m,surface_pressure,visibility,is_day",
      daily: "weather_code,temperature_2m_min,temperature_2m_max,apparent_temperature_min,apparent_temperature_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max,sunrise,sunset",
      timezone: "Asia/Shanghai",
      forecast_days: "5",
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
    const utcOffsetSeconds = payload.utc_offset_seconds ?? 8 * 60 * 60;
    const hourlyForecast = (payload.hourly?.time ?? [])
      .map((timestamp, index) => {
        const hourlyCode = payload.hourly?.weather_code?.[index] ?? 0;
        const hourlyInfo = WEATHER_CODE_MAP[hourlyCode] ?? {
          label: "Weather update",
          suggestion: "Check conditions before heading out"
        };

        return {
          apparentTemperatureC: payload.hourly?.apparent_temperature?.[index] ?? null,
          humidityPercent: payload.hourly?.relative_humidity_2m?.[index] ?? null,
          precipitationMm: payload.hourly?.precipitation?.[index] ?? null,
          pressureHpa: payload.hourly?.surface_pressure?.[index] ?? null,
          time: new Date(timestamp * 1000).toISOString(),
          temperatureC: payload.hourly?.temperature_2m?.[index] ?? null,
          visibilityKm: payload.hourly?.visibility?.[index] != null
            ? Number(((payload.hourly.visibility[index] ?? 0) / 1000).toFixed(1))
            : null,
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
        return Number.isFinite(entryTime) && entryTime >= currentTimestampMs - 60 * 60 * 1000 && entryTime <= currentTimestampMs + 60 * 60 * 60 * 1000;
      });
    const dailyForecast = (payload.daily?.time ?? []).map((timestamp, index) => {
      const dailyCode = payload.daily?.weather_code?.[index] ?? 0;
      const dailyInfo = WEATHER_CODE_MAP[dailyCode] ?? {
        label: "Weather update",
        suggestion: "Check conditions before heading out"
      };

      return {
        apparentTemperatureMaxC: payload.daily?.apparent_temperature_max?.[index] ?? null,
        apparentTemperatureMinC: payload.daily?.apparent_temperature_min?.[index] ?? null,
        date: new Date((timestamp + utcOffsetSeconds) * 1000).toISOString().slice(0, 10),
        precipitationSumMm: payload.daily?.precipitation_sum?.[index] ?? null,
        sunrise: payload.daily?.sunrise?.[index] ? new Date(payload.daily.sunrise[index] * 1000).toISOString() : null,
        sunset: payload.daily?.sunset?.[index] ? new Date(payload.daily.sunset[index] * 1000).toISOString() : null,
        temperatureMinC: payload.daily?.temperature_2m_min?.[index] ?? null,
        temperatureMaxC: payload.daily?.temperature_2m_max?.[index] ?? null,
        uvIndexMax: payload.daily?.uv_index_max?.[index] ?? null,
        weatherCode: dailyCode,
        weatherLabel: dailyInfo.label,
        precipitationProbabilityMax: payload.daily?.precipitation_probability_max?.[index] ?? null,
        windSpeedKmhMax: payload.daily?.wind_speed_10m_max?.[index] ?? null,
        suggestion: dailyInfo.suggestion
      };
    });

    const normalized = {
      apparentTemperatureC: payload.current?.apparent_temperature ?? null,
      humidityPercent: payload.current?.relative_humidity_2m ?? null,
      locationLabel,
      precipitationMm: payload.current?.precipitation ?? null,
      pressureHpa: payload.current?.surface_pressure ?? null,
      sunrise: dailyForecast[0]?.sunrise ?? null,
      sunset: dailyForecast[0]?.sunset ?? null,
      temperatureC: payload.current?.temperature_2m ?? 0,
      weatherCode,
      weatherLabel: weatherInfo.label,
      uvIndexMax: dailyForecast[0]?.uvIndexMax ?? null,
      visibilityKm: payload.current?.visibility != null ? Number((payload.current.visibility / 1000).toFixed(1)) : null,
      windSpeedKmh: payload.current?.wind_speed_10m ?? null,
      tempMinC: dailyForecast[0]?.temperatureMinC ?? null,
      tempMaxC: dailyForecast[0]?.temperatureMaxC ?? null,
      precipitationProbabilityMax: dailyForecast[0]?.precipitationProbabilityMax ?? null,
      suggestion: weatherInfo.suggestion,
      updatedAt: payload.current?.time ? new Date(payload.current.time * 1000).toISOString() : new Date().toISOString(),
      hourlyForecast,
      dailyForecast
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
