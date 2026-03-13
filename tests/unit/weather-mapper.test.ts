import { describe, expect, it } from "vitest";

import { normalizeWeatherSnapshot } from "@/modules/weather/lib/weatherMapper";

describe("weather mapper", () => {
  it("normalizes daily forecast payloads and backfills top-level highs and lows", () => {
    const snapshot = normalizeWeatherSnapshot({
      humidityPercent: 58,
      locationLabel: "Lijiang Old Town",
      pressureHpa: 1009,
      weatherCode: 2,
      weatherLabel: "Partly cloudy",
      temperatureC: 18,
      dailyForecast: [
        {
          apparentTemperatureMaxC: 23,
          apparentTemperatureMinC: 11,
          date: "2026-03-12",
          precipitationProbabilityMax: 35,
          precipitationSumMm: 1.8,
          sunrise: "2026-03-12T23:12:00.000Z",
          sunset: "2026-03-13T11:18:00.000Z",
          temperatureMaxC: 22,
          temperatureMinC: 12,
          uvIndexMax: 6.2,
          weatherCode: 2,
          weatherLabel: "Partly cloudy",
          windSpeedKmhMax: 16,
        },
      ],
    });

    expect(snapshot.dailyForecast).toHaveLength(1);
    expect(snapshot.tempMaxC).toBe(22);
    expect(snapshot.tempMinC).toBe(12);
    expect(snapshot.precipitationProbabilityMax).toBe(35);
    expect(snapshot.uvIndexMax).toBe(6.2);
    expect(snapshot.sunrise).toBe("2026-03-12T23:12:00.000Z");
    expect(snapshot.humidityPercent).toBe(58);
    expect(snapshot.pressureHpa).toBe(1009);
  });

  it("stays tolerant when older payloads do not include daily forecast", () => {
    const snapshot = normalizeWeatherSnapshot({
      locationLabel: "Lijiang",
      precipitationProbabilityMax: 40,
      tempMaxC: 25,
      tempMinC: 14,
      temperatureC: 19,
      weatherCode: 1,
      weatherLabel: "Mainly clear",
    });

    expect(snapshot.dailyForecast).toEqual([]);
    expect(snapshot.tempMaxC).toBe(25);
    expect(snapshot.tempMinC).toBe(14);
  });
});
