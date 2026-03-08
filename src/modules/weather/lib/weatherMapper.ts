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
};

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
    updatedAt: payload?.updatedAt || new Date().toISOString()
  };
}

export function formatTemperature(value: number | null) {
  if (value === null || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)}°C`;
}
