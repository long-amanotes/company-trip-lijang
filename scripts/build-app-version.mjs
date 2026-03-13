import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");
const BUILD_TIME_ZONE = "Asia/Ho_Chi_Minh";

async function getPackageVersion() {
  const packageJsonPath = path.join(projectRoot, "package.json");
  const contents = await fs.readFile(packageJsonPath, "utf8");
  return JSON.parse(contents).version;
}

function getDateParts(date, timeZone = BUILD_TIME_ZONE) {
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

  return formatter.formatToParts(date).reduce((accumulator, part) => {
    if (part.type !== "literal") {
      accumulator[part.type] = part.value;
    }

    return accumulator;
  }, {});
}

function getTimeZoneOffset(date, timeZone = BUILD_TIME_ZONE) {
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

function formatDateCode(date, timeZone = BUILD_TIME_ZONE) {
  const parts = getDateParts(date, timeZone);
  return `${parts.year.slice(-2)}${parts.month}${parts.day}`;
}

function formatBuildTimestamp(date, timeZone = BUILD_TIME_ZONE) {
  const parts = getDateParts(date, timeZone);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${getTimeZoneOffset(date, timeZone)}`;
}

function formatBuildVersion(baseVersion, dateCode, sequence) {
  return `${baseVersion}-${dateCode}${String(sequence).padStart(2, "0")}`;
}

function resolveBuildChannel() {
  switch (process.env.VERCEL_ENV) {
    case "production":
      return "production";
    case "preview":
      return "preview";
    default:
      return "local";
  }
}

async function allocateRemoteVersion(baseVersion, channel, builtAt) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL/VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for build version allocation.");
  }

  const requestBodies = [
    {
      p_base_version: baseVersion,
      p_channel: channel,
      p_tz: BUILD_TIME_ZONE,
    },
    {
      base_version: baseVersion,
      channel,
      tz: BUILD_TIME_ZONE,
    },
  ];
  const requestHeaders = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  let row = null;
  const failures = [];

  for (const body of requestBodies) {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/allocate_app_build_version`, {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      failures.push(`${response.status}: ${await response.text()}`);
      continue;
    }

    const payload = await response.json();
    const nextRow = Array.isArray(payload) ? payload[0] : payload;
    if (nextRow && typeof nextRow.version === "string" && typeof nextRow.date_code === "string" && typeof nextRow.sequence === "number") {
      row = nextRow;
      break;
    }

    failures.push(`Unexpected version allocation payload: ${JSON.stringify(payload)}`);
  }

  if (!row) {
    throw new Error(`Version allocation failed: ${failures.join(" | ")}`);
  }

  return {
    version: row.version,
    baseVersion,
    dateCode: row.date_code,
    sequence: row.sequence,
    channel,
    builtAt,
    deploymentId: process.env.VERCEL_DEPLOYMENT_ID || channel,
    commitSha: (process.env.VERCEL_GIT_COMMIT_SHA || "local").slice(0, 7),
  };
}

function buildLocalVersion(baseVersion, builtAt) {
  const now = new Date();
  const dateCode = formatDateCode(now);

  return {
    version: formatBuildVersion(baseVersion, dateCode, 0),
    baseVersion,
    dateCode,
    sequence: 0,
    channel: "local",
    builtAt,
    deploymentId: "local",
    commitSha: "local",
  };
}

function runCommand(command, args, env) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: "inherit",
    env,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function main() {
  const baseVersion = await getPackageVersion();
  const now = new Date();
  const builtAt = formatBuildTimestamp(now);
  const channel = resolveBuildChannel();
  const buildInfo = channel === "local"
    ? buildLocalVersion(baseVersion, builtAt)
    : await allocateRemoteVersion(baseVersion, channel, builtAt);

  const buildEnv = {
    ...process.env,
    VITE_APP_VERSION: buildInfo.version,
    VITE_APP_BASE_VERSION: buildInfo.baseVersion,
    VITE_APP_DATE_CODE: buildInfo.dateCode,
    VITE_APP_SEQUENCE: String(buildInfo.sequence),
    VITE_APP_CHANNEL: buildInfo.channel,
    VITE_APP_BUILT_AT: buildInfo.builtAt,
    VITE_APP_DEPLOYMENT_ID: buildInfo.deploymentId,
    VITE_APP_COMMIT_SHA: buildInfo.commitSha,
  };

  const pnpmCommand = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
  runCommand(pnpmCommand, ["exec", "tsc"], buildEnv);
  runCommand(pnpmCommand, ["exec", "refine", "build"], buildEnv);

  await fs.mkdir(distDir, { recursive: true });
  await fs.writeFile(path.join(distDir, "version.json"), `${JSON.stringify(buildInfo, null, 2)}\n`, "utf8");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
