export type WeatherHourlyForecast = {
  time: string;
  temperatureC: number | null;
  weatherCode: number;
  weatherLabel: string;
  windSpeedKmh: number | null;
  precipitationProbability: number | null;
  isDay: boolean;
  suggestion: string;
};

export type WeatherSnapshot = {
  locationLabel: string;
  temperatureC: number;
  weatherCode: number;
  weatherLabel: string;
  windSpeedKmh: number | null;
  tempMinC: number | null;
  tempMaxC: number | null;
  precipitationProbabilityMax: number | null;
  suggestion: string;
  updatedAt: string;
  hourlyForecast: WeatherHourlyForecast[];
};

function normalizeHourlyForecast(payload: Partial<WeatherHourlyForecast> | null | undefined): WeatherHourlyForecast {
  return {
    time: payload?.time || new Date().toISOString(),
    temperatureC: payload?.temperatureC ?? null,
    weatherCode: Number(payload?.weatherCode ?? 0),
    weatherLabel: payload?.weatherLabel || "Weather update",
    windSpeedKmh: payload?.windSpeedKmh ?? null,
    precipitationProbability: payload?.precipitationProbability ?? null,
    isDay: payload?.isDay ?? true,
    suggestion: payload?.suggestion || "Check conditions before heading out"
  };
}

export function normalizeWeatherSnapshot(payload: Partial<WeatherSnapshot> | null | undefined): WeatherSnapshot {
  return {
    locationLabel: payload?.locationLabel || "Lijiang",
    temperatureC: Number(payload?.temperatureC ?? 0),
    weatherCode: Number(payload?.weatherCode ?? 0),
    weatherLabel: payload?.weatherLabel || "Weather update",
    windSpeedKmh: payload?.windSpeedKmh ?? null,
    tempMinC: payload?.tempMinC ?? null,
    tempMaxC: payload?.tempMaxC ?? null,
    precipitationProbabilityMax: payload?.precipitationProbabilityMax ?? null,
    suggestion: payload?.suggestion || "Check conditions before heading out",
    updatedAt: payload?.updatedAt || new Date().toISOString(),
    hourlyForecast: Array.isArray(payload?.hourlyForecast)
      ? payload.hourlyForecast.map((entry) => normalizeHourlyForecast(entry))
      : []
  };
}

export function formatTemperature(value: number | null) {
  if (value === null || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)}°C`;
}
