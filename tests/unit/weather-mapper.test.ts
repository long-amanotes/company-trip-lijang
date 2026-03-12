import { describe, expect, it } from "vitest";

import { normalizeWeatherSnapshot } from "@/modules/weather/lib/weatherMapper";

describe("weather mapper", () => {
  it("normalizes daily forecast payloads and backfills top-level highs and lows", () => {
    const snapshot = normalizeWeatherSnapshot({
      locationLabel: "Lijiang Old Town",
      weatherCode: 2,
      weatherLabel: "Partly cloudy",
      temperatureC: 18,
      dailyForecast: [
        {
          date: "2026-03-12",
          precipitationProbabilityMax: 35,
          temperatureMaxC: 22,
          temperatureMinC: 12,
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
