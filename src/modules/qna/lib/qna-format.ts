export function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) {
    return `${Math.max(minutes, 1)}m`;
  }

  if (hours < 24) {
    return `${hours}h`;
  }

  return `${days}d`;
}
