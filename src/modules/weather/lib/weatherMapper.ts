export type WeatherHourlyForecast = {
  apparentTemperatureC: number | null;
  humidityPercent: number | null;
  precipitationMm: number | null;
  pressureHpa: number | null;
  time: string;
  temperatureC: number | null;
  visibilityKm: number | null;
  weatherCode: number;
  weatherLabel: string;
  windSpeedKmh: number | null;
  precipitationProbability: number | null;
  isDay: boolean;
  suggestion: string;
};

export type WeatherDailyForecast = {
  apparentTemperatureMaxC: number | null;
  apparentTemperatureMinC: number | null;
  date: string;
  precipitationSumMm: number | null;
  sunrise: string | null;
  sunset: string | null;
  temperatureMinC: number | null;
  temperatureMaxC: number | null;
  uvIndexMax: number | null;
  weatherCode: number;
  weatherLabel: string;
  precipitationProbabilityMax: number | null;
  windSpeedKmhMax: number | null;
  suggestion: string;
};

export type WeatherSnapshot = {
  apparentTemperatureC: number | null;
  humidityPercent: number | null;
  locationLabel: string;
  precipitationMm: number | null;
  pressureHpa: number | null;
  sunrise: string | null;
  sunset: string | null;
  temperatureC: number;
  weatherCode: number;
  weatherLabel: string;
  uvIndexMax: number | null;
  visibilityKm: number | null;
  windSpeedKmh: number | null;
  tempMinC: number | null;
  tempMaxC: number | null;
  precipitationProbabilityMax: number | null;
  suggestion: string;
  updatedAt: string;
  hourlyForecast: WeatherHourlyForecast[];
  dailyForecast: WeatherDailyForecast[];
};

type WeatherSnapshotPayload = Partial<Omit<WeatherSnapshot, "dailyForecast" | "hourlyForecast">> & {
  dailyForecast?: Array<Partial<WeatherDailyForecast> | null | undefined>;
  hourlyForecast?: Array<Partial<WeatherHourlyForecast> | null | undefined>;
};

function normalizeHourlyForecast(payload: Partial<WeatherHourlyForecast> | null | undefined): WeatherHourlyForecast {
  return {
    apparentTemperatureC: payload?.apparentTemperatureC ?? null,
    humidityPercent: payload?.humidityPercent ?? null,
    precipitationMm: payload?.precipitationMm ?? null,
    pressureHpa: payload?.pressureHpa ?? null,
    time: payload?.time || new Date().toISOString(),
    temperatureC: payload?.temperatureC ?? null,
    visibilityKm: payload?.visibilityKm ?? null,
    weatherCode: Number(payload?.weatherCode ?? 0),
    weatherLabel: payload?.weatherLabel || "Weather update",
    windSpeedKmh: payload?.windSpeedKmh ?? null,
    precipitationProbability: payload?.precipitationProbability ?? null,
    isDay: payload?.isDay ?? true,
    suggestion: payload?.suggestion || "Check conditions before heading out"
  };
}

function normalizeDailyForecast(payload: Partial<WeatherDailyForecast> | null | undefined): WeatherDailyForecast {
  return {
    apparentTemperatureMaxC: payload?.apparentTemperatureMaxC ?? null,
    apparentTemperatureMinC: payload?.apparentTemperatureMinC ?? null,
    date: payload?.date || new Date().toISOString().slice(0, 10),
    precipitationSumMm: payload?.precipitationSumMm ?? null,
    sunrise: payload?.sunrise ?? null,
    sunset: payload?.sunset ?? null,
    temperatureMinC: payload?.temperatureMinC ?? null,
    temperatureMaxC: payload?.temperatureMaxC ?? null,
    uvIndexMax: payload?.uvIndexMax ?? null,
    weatherCode: Number(payload?.weatherCode ?? 0),
    weatherLabel: payload?.weatherLabel || "Weather update",
    precipitationProbabilityMax: payload?.precipitationProbabilityMax ?? null,
    windSpeedKmhMax: payload?.windSpeedKmhMax ?? null,
    suggestion: payload?.suggestion || "Check conditions before heading out"
  };
}

export function normalizeWeatherSnapshot(payload: WeatherSnapshotPayload | null | undefined): WeatherSnapshot {
  const normalizedDailyForecast = Array.isArray(payload?.dailyForecast)
    ? payload.dailyForecast.map((entry) => normalizeDailyForecast(entry))
    : [];
  const firstDailyForecast = normalizedDailyForecast[0];

  return {
    apparentTemperatureC: payload?.apparentTemperatureC ?? null,
    humidityPercent: payload?.humidityPercent ?? null,
    locationLabel: payload?.locationLabel || "Lijiang",
    precipitationMm: payload?.precipitationMm ?? null,
    pressureHpa: payload?.pressureHpa ?? null,
    sunrise: payload?.sunrise ?? firstDailyForecast?.sunrise ?? null,
    sunset: payload?.sunset ?? firstDailyForecast?.sunset ?? null,
    temperatureC: Number(payload?.temperatureC ?? 0),
    weatherCode: Number(payload?.weatherCode ?? 0),
    weatherLabel: payload?.weatherLabel || "Weather update",
    uvIndexMax: payload?.uvIndexMax ?? firstDailyForecast?.uvIndexMax ?? null,
    visibilityKm: payload?.visibilityKm ?? null,
    windSpeedKmh: payload?.windSpeedKmh ?? null,
    tempMinC: payload?.tempMinC ?? firstDailyForecast?.temperatureMinC ?? null,
    tempMaxC: payload?.tempMaxC ?? firstDailyForecast?.temperatureMaxC ?? null,
    precipitationProbabilityMax: payload?.precipitationProbabilityMax ?? firstDailyForecast?.precipitationProbabilityMax ?? null,
    suggestion: payload?.suggestion || "Check conditions before heading out",
    updatedAt: payload?.updatedAt || new Date().toISOString(),
    hourlyForecast: Array.isArray(payload?.hourlyForecast)
      ? payload.hourlyForecast.map((entry) => normalizeHourlyForecast(entry))
      : [],
    dailyForecast: normalizedDailyForecast
  };
}

export function formatTemperature(value: number | null) {
  if (value === null || Number.isNaN(value)) {
    return "--";
  }

  return `${Math.round(value)}°C`;
}
