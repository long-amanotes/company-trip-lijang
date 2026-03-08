const SESSION_STARTED_AT_KEY = "lijiang-auth-session-started-at";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function parseTimestamp(value: string | null) {
  if (!value) {
    return null;
  }

  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : timestamp;
}

export function clearSessionStartedAt() {
  window.localStorage.removeItem(SESSION_STARTED_AT_KEY);
}

export function readSessionStartedAt() {
  return parseTimestamp(window.localStorage.getItem(SESSION_STARTED_AT_KEY));
}

export function writeSessionStartedAt(value: string | number | Date) {
  const isoValue =
    value instanceof Date ? value.toISOString() : typeof value === "number" ? new Date(value).toISOString() : value;

  if (parseTimestamp(isoValue) === null) {
    return;
  }

  window.localStorage.setItem(SESSION_STARTED_AT_KEY, isoValue);
}

export function seedSessionStartedAt(lastSignInAt?: string | null) {
  const existingTimestamp = readSessionStartedAt();
  if (existingTimestamp !== null) {
    return existingTimestamp;
  }

  const fallbackTimestamp = parseTimestamp(lastSignInAt ?? null) ?? Date.now();
  writeSessionStartedAt(fallbackTimestamp);
  return fallbackTimestamp;
}

export function hasSessionExceededMaxAge(startedAt: number, now = Date.now()) {
  return now - startedAt >= SESSION_MAX_AGE_MS;
}

