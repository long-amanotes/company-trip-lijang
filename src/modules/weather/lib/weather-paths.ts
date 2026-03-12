export function getWeatherPath(stopId?: string | null) {
  if (!stopId) {
    return "/weather";
  }

  const params = new URLSearchParams({ stop: stopId });
  return `/weather?${params.toString()}`;
}
