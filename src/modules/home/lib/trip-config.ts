export const TRIP_TITLE = "Amanotes Lijiang Trip 2026";
export const TRIP_DESTINATION = "Lijiang, Yunnan";
export const TRIP_DATE_RANGE_LABEL = "14 Apr 2026 - 18 Apr 2026";
export const TRIP_START_ISO = "2026-04-14T00:00:00+07:00";
export const TRIP_END_ISO = "2026-04-18T23:59:00+08:00";

export const LIJIANG_WEATHER_CONFIG = {
  latitude: 26.8721,
  longitude: 100.2389,
  locationLabel: "Lijiang"
};

export function getTripCountdown(now = Date.now()) {
  const tripStart = new Date(TRIP_START_ISO).getTime();
  const remaining = tripStart - now;

  if (remaining <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      hasStarted: true
    };
  }

  return {
    days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
    hours: Math.floor((remaining / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((remaining / (1000 * 60)) % 60),
    hasStarted: false
  };
}
