import packageJson from "../../package.json";

export const BUILD_TIME_ZONE = "Asia/Ho_Chi_Minh";
export const LOCAL_BUILD_SEQUENCE = 0;

export type BuildChannel = "local" | "preview" | "production";

export interface BuildInfo {
  version: string;
  baseVersion: string;
  dateCode: string;
  sequence: number;
  channel: BuildChannel;
  builtAt: string;
  deploymentId: string;
  commitSha: string;
}

type BuildInfoLike = Partial<Record<keyof BuildInfo, unknown>>;

function getDateParts(date: Date, timeZone = BUILD_TIME_ZONE) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  return formatter.formatToParts(date).reduce<Record<string, string>>((accumulator, part) => {
    if (part.type !== "literal") {
      accumulator[part.type] = part.value;
    }

    return accumulator;
  }, {});
}

function getTimeZoneOffset(date: Date, timeZone = BUILD_TIME_ZONE) {
  const offsetToken = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")
    ?.value;

  if (!offsetToken || offsetToken === "GMT" || offsetToken === "UTC") {
    return "Z";
  }

  const match = offsetToken.match(/^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/);
  if (!match) {
    return "Z";
  }

  const [, sign, hours, minutes = "00"] = match;
  return `${sign}${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`;
}

export function formatDateCode(date: Date, timeZone = BUILD_TIME_ZONE) {
  const parts = getDateParts(date, timeZone);
  return `${parts.year.slice(-2)}${parts.month}${parts.day}`;
}

export function formatBuildTimestamp(date: Date, timeZone = BUILD_TIME_ZONE) {
  const parts = getDateParts(date, timeZone);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${getTimeZoneOffset(date, timeZone)}`;
}

export function formatBuildVersion(baseVersion: string, dateCode: string, sequence: number) {
  return `${baseVersion}-${dateCode}${String(sequence).padStart(2, "0")}`;
}

export function parseBuildVersion(version: string) {
  const match = version.match(/^(?<baseVersion>\d+\.\d+\.\d+)-(?<dateCode>\d{6})(?<sequence>\d{2})$/);
  if (!match?.groups) {
    return null;
  }

  return {
    baseVersion: match.groups.baseVersion,
    dateCode: match.groups.dateCode,
    sequence: Number(match.groups.sequence),
  };
}

function isBuildChannel(value: unknown): value is BuildChannel {
  return value === "local" || value === "preview" || value === "production";
}

export function getDefaultBaseVersion() {
  return packageJson.version;
}

export function getFallbackBuildInfo(now = new Date()): BuildInfo {
  const baseVersion = getDefaultBaseVersion();
  const dateCode = formatDateCode(now);

  return {
    version: formatBuildVersion(baseVersion, dateCode, LOCAL_BUILD_SEQUENCE),
    baseVersion,
    dateCode,
    sequence: LOCAL_BUILD_SEQUENCE,
    channel: "local",
    builtAt: formatBuildTimestamp(now),
    deploymentId: "local",
    commitSha: "local",
  };
}

export function normalizeBuildInfo(value: BuildInfoLike): BuildInfo | null {
  const version = typeof value.version === "string" ? value.version : null;
  const baseVersion = typeof value.baseVersion === "string" ? value.baseVersion : null;
  const dateCode = typeof value.dateCode === "string" ? value.dateCode : null;
  const sequence = typeof value.sequence === "number"
    ? value.sequence
    : typeof value.sequence === "string"
      ? Number(value.sequence)
      : NaN;
  const channel = value.channel;
  const builtAt = typeof value.builtAt === "string" ? value.builtAt : null;
  const deploymentId = typeof value.deploymentId === "string" ? value.deploymentId : null;
  const commitSha = typeof value.commitSha === "string" ? value.commitSha : null;

  if (
    !version ||
    !baseVersion ||
    !dateCode ||
    !builtAt ||
    !deploymentId ||
    !commitSha ||
    !Number.isInteger(sequence) ||
    sequence < 0 ||
    !isBuildChannel(channel)
  ) {
    return null;
  }

  return {
    version,
    baseVersion,
    dateCode,
    sequence,
    channel,
    builtAt,
    deploymentId,
    commitSha,
  };
}

export function getCurrentBuildInfo(): BuildInfo {
  const fallback = getFallbackBuildInfo();

  return normalizeBuildInfo({
    version: import.meta.env.VITE_APP_VERSION ?? fallback.version,
    baseVersion: import.meta.env.VITE_APP_BASE_VERSION ?? fallback.baseVersion,
    dateCode: import.meta.env.VITE_APP_DATE_CODE ?? fallback.dateCode,
    sequence: import.meta.env.VITE_APP_SEQUENCE ?? String(fallback.sequence),
    channel: import.meta.env.VITE_APP_CHANNEL ?? fallback.channel,
    builtAt: import.meta.env.VITE_APP_BUILT_AT ?? fallback.builtAt,
    deploymentId: import.meta.env.VITE_APP_DEPLOYMENT_ID ?? fallback.deploymentId,
    commitSha: import.meta.env.VITE_APP_COMMIT_SHA ?? fallback.commitSha,
  }) ?? fallback;
}

export async function fetchLatestBuildInfo(signal?: AbortSignal) {
  try {
    const response = await fetch("/version.json", {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache",
      },
      signal,
    });

    if (!response.ok) {
      return null;
    }

    const payload = await response.json() as BuildInfoLike;
    return normalizeBuildInfo(payload);
  } catch {
    return null;
  }
}
