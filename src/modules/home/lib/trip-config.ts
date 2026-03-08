export const TRIP_TITLE = "Amanotes Lijiang Trip 2026";
export const TRIP_DESTINATION = "Lijiang, Yunnan";
export const TRIP_DATE_RANGE_LABEL = "14 Apr 2026 - 18 Apr 2026";
export const TRIP_START_ISO = "2026-04-14T00:00:00+07:00";
export const TRIP_END_ISO = "2026-04-18T23:59:00+08:00";

export type TripWeatherStop = {
  coverImageUrl: string;
  id: string;
  latitude: number;
  locationLabel: string;
  longitude: number;
  shortLabel: string;
};

export const TRIP_WEATHER_STOPS: TripWeatherStop[] = [
  {
    id: "lijiang-old-town",
    shortLabel: "Old Town",
    locationLabel: "Lijiang Old Town",
    latitude: 26.8721,
    longitude: 100.2389,
    coverImageUrl:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "jade-dragon",
    shortLabel: "Jade Dragon",
    locationLabel: "Jade Dragon Snow Mountain",
    latitude: 27.1017,
    longitude: 100.1871,
    coverImageUrl:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "shuhe",
    shortLabel: "Shuhe",
    locationLabel: "Shuhe Ancient Town",
    latitude: 26.9283,
    longitude: 100.2116,
    coverImageUrl:
      "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "lijiang-airport",
    shortLabel: "Airport",
    locationLabel: "Lijiang Sanyi Airport",
    latitude: 26.6791,
    longitude: 100.246,
    coverImageUrl:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80"
  }
];

export const DEFAULT_TRIP_WEATHER_STOP = TRIP_WEATHER_STOPS[0];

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
