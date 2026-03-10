#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

import { createClient } from "@supabase/supabase-js";

loadEnvFile(path.resolve(process.cwd(), ".env"));

const args = parseArgs(process.argv.slice(2));
const mode = requiredArg(args, "mode");
const inputPath = path.resolve(requiredArg(args, "input"));
const outputDir = path.resolve(args["output-dir"] ?? ".tmp/lijiang-import");

const rawInput = readJson(inputPath);
const normalized = normalizePayload(rawInput);
const plan = buildImportPlan(normalized);

ensureDir(outputDir);
writeJson(path.join(outputDir, "normalized.json"), normalized);
fs.writeFileSync(path.join(outputDir, "dry-run.md"), renderDryRun(plan));
fs.writeFileSync(path.join(outputDir, "upsert-current-schema.sql"), renderSql(plan));
fs.writeFileSync(path.join(outputDir, "skipped.csv"), renderSkippedCsv(plan.skippedRows));

if (mode === "dry-run") {
  printSummary("dry-run", {
    usersToPrecreate: plan.uniqueYesUsers.length,
    skippedRows: plan.skippedRows.length,
    passportStatusesResolved: plan.userSubmissions.filter((row) => row.passport_status).length,
    visaStatusesResolved: plan.userSubmissions.filter((row) => row.visa_status).length,
    flightsPrepared: plan.flights.length,
    allocationsReady: plan.userAllocations.readyCount,
    allocationsUnavailable: plan.userAllocations.unavailableCount,
    scheduleReady: plan.scheduleItems.readyCount,
    scheduleUnavailable: plan.scheduleItems.unavailableCount
  });
  process.exit(0);
}

const supabase = createAdminClient();

if (mode === "precreate-users") {
  const result = await precreateUsers({ supabase, users: plan.uniqueYesUsers });
  printSummary(mode, result);
  process.exit(0);
}

if (mode === "apply-current-schema") {
  const result = await applyCurrentSchema({ supabase, plan });
  printSummary(mode, result);
  process.exit(0);
}

throw new Error(
  `Unsupported mode "${mode}". Use one of: dry-run, precreate-users, apply-current-schema.`
);

function parseArgs(argv) {
  const parsed = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const withoutPrefix = token.slice(2);
    const equalsIndex = withoutPrefix.indexOf("=");

    if (equalsIndex >= 0) {
      parsed[withoutPrefix.slice(0, equalsIndex)] = withoutPrefix.slice(equalsIndex + 1);
      continue;
    }

    const next = argv[index + 1];
    if (next && !next.startsWith("--")) {
      parsed[withoutPrefix] = next;
      index += 1;
    } else {
      parsed[withoutPrefix] = "true";
    }
  }

  return parsed;
}

function requiredArg(args, key) {
  const value = args[key];
  if (!value) {
    throw new Error(`Missing --${key}`);
  }
  return value;
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/u)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex <= 0) continue;

    const key = trimmed.slice(0, equalsIndex).trim();
    let value = trimmed.slice(equalsIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function createAdminClient() {
  const supabaseUrl = requireEnv("SUPABASE_URL");
  const supabaseServiceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env ${name}.`);
  }
  return value;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function normalizePayload(payload) {
  return {
    participant_rows: Array.isArray(payload?.participant_rows)
      ? payload.participant_rows.map(normalizeParticipantRow)
      : [],
    document_rows: Array.isArray(payload?.document_rows)
      ? payload.document_rows.map(normalizeDocumentRow)
      : [],
    flight_rows: Array.isArray(payload?.flight_rows)
      ? payload.flight_rows.map(normalizeFlightRow)
      : [],
    schedule_rows: Array.isArray(payload?.schedule_rows)
      ? payload.schedule_rows.map(normalizeScheduleRow)
      : []
  };
}

function normalizeParticipantRow(row) {
  return {
    employee_name: normalizeText(row?.employee_name),
    start_date: normalizeText(row?.start_date),
    department: normalizeText(row?.department),
    division: normalizeText(row?.division),
    primary_email: sanitizeEmail(row?.primary_email),
    rsvp: normalizeStatus(row?.rsvp),
    document_submit: normalizeStatus(row?.document_submit)
  };
}

function normalizeDocumentRow(row) {
  return {
    row_no: toInt(row?.row_no),
    employee_id: normalizeText(row?.employee_id),
    employee_name: normalizeText(row?.employee_name),
    department: normalizeText(row?.department),
    primary_email: sanitizeEmail(row?.primary_email),
    gender: normalizeText(row?.gender),
    passport_info: normalizeText(row?.passport_info),
    photoshoot_slot: normalizeText(row?.photoshoot_slot),
    passport_image: normalizeText(row?.passport_image),
    profile_photo: normalizeText(row?.profile_photo),
    visa_status: normalizeStatus(row?.visa_status)
  };
}

function normalizeFlightRow(row) {
  return {
    code: normalizeText(row?.code).toUpperCase(),
    direction: normalizeFlightDirection(row?.direction),
    origin_airport: normalizeText(row?.origin_airport).toUpperCase(),
    destination_airport: normalizeText(row?.destination_airport).toUpperCase(),
    airline: normalizeText(row?.airline),
    departure_time: normalizeText(row?.departure_time),
    arrival_time: normalizeText(row?.arrival_time),
    departure_terminal: normalizeText(row?.departure_terminal),
    arrival_terminal: normalizeText(row?.arrival_terminal),
    departure_gate: normalizeText(row?.departure_gate),
    arrival_gate: normalizeText(row?.arrival_gate),
    baggage_info: normalizeText(row?.baggage_info),
    boarding_time: normalizeText(row?.boarding_time),
    seat_number: normalizeText(row?.seat_number),
    seat_map_url: normalizeText(row?.seat_map_url),
    duration_minutes: toInt(row?.duration_minutes),
    notes: normalizeText(row?.notes)
  };
}

function normalizeScheduleRow(row) {
  return {
    day_number: toInt(row?.day_number),
    date_label: normalizeText(row?.date_label),
    title: normalizeText(row?.title),
    meal: normalizeText(row?.meal),
    description: normalizeText(row?.description),
    time_block: normalizeTimeBlock(row?.time_block),
    location: normalizeText(row?.location),
    time_range: normalizeText(row?.time_range),
    sort_order: Number.isInteger(row?.sort_order) ? row.sort_order : null
  };
}

function normalizeText(value) {
  return String(value ?? "").replace(/\s+/gu, " ").trim();
}

function normalizeStatus(value) {
  const normalized = normalizeText(value).toUpperCase();
  return normalized;
}

function normalizeFlightDirection(value) {
  const normalized = normalizeStatus(value);
  if (normalized === "OUTBOUND" || normalized === "DEPARTURE") return "departure";
  if (normalized === "INBOUND" || normalized === "RETURN") return "return";
  return "";
}

function normalizeTimeBlock(value) {
  const normalized = normalizeStatus(value).toLowerCase();
  if (normalized === "morning" || normalized === "afternoon" || normalized === "evening") {
    return normalized;
  }
  return "";
}

function sanitizeEmail(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const hrefMatch = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/iu);
  return (hrefMatch?.[0] ?? raw).trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email);
}

function toInt(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number.parseInt(String(value), 10);
  return Number.isFinite(number) ? number : null;
}

function buildImportPlan(normalized) {
  const skippedRows = [];
  const uniqueYesUsers = [];
  const firstYesByEmail = new Map();

  normalized.participant_rows.forEach((row, index) => {
    const lineNumber = index + 1;

    if (row.rsvp !== "YES") {
      skippedRows.push(makeSkippedRow(lineNumber, row, "rsvp_not_yes"));
      return;
    }

    if (!row.primary_email) {
      skippedRows.push(makeSkippedRow(lineNumber, row, "missing_email"));
      return;
    }

    if (!isValidEmail(row.primary_email)) {
      skippedRows.push(makeSkippedRow(lineNumber, row, "invalid_email"));
      return;
    }

    const existing = firstYesByEmail.get(row.primary_email);
    if (existing) {
      skippedRows.push(
        makeSkippedRow(lineNumber, row, "duplicate_email", `already kept from participant row ${existing.line}`)
      );
      return;
    }

    const entry = {
      line: lineNumber,
      employee_name: row.employee_name,
      start_date: row.start_date,
      department: row.department,
      division: row.division,
      email: row.primary_email,
      required_documents_status: row.document_submit || null
    };

    firstYesByEmail.set(row.primary_email, entry);
    uniqueYesUsers.push(entry);
  });

  const documentsByEmail = new Map();
  for (const row of normalized.document_rows) {
    if (!row.primary_email || !isValidEmail(row.primary_email)) continue;

    const current = documentsByEmail.get(row.primary_email);
    const next = {
      row_no: row.row_no,
      employee_name: row.employee_name,
      passport_status: derivePassportStatus(row.passport_info),
      visa_status: deriveVisaStatus(row),
      passport_info: row.passport_info,
      photoshoot_slot: row.photoshoot_slot
    };

    if (!current) {
      documentsByEmail.set(row.primary_email, next);
      continue;
    }

    const currentScore = scoreDocumentRow(current);
    const nextScore = scoreDocumentRow(next);
    if (nextScore >= currentScore) {
      documentsByEmail.set(row.primary_email, next);
    }
  }

  const userSubmissions = uniqueYesUsers.map((user) => {
    const documentRow = documentsByEmail.get(user.email);
    return {
      email: user.email,
      display_name: user.employee_name,
      passport_status: documentRow?.passport_status ?? null,
      visa_status: documentRow?.visa_status ?? null,
      required_documents_status: user.required_documents_status || null,
      dietary_notes: null,
      notes: null
    };
  });

  const flights = normalized.flight_rows
    .filter((row) => row.code && row.direction && row.origin_airport && row.destination_airport)
    .map((row) => ({
      ...row,
      departure_terminal: row.departure_terminal || null,
      arrival_terminal: row.arrival_terminal || null,
      departure_gate: row.departure_gate || null,
      arrival_gate: row.arrival_gate || null,
      baggage_info: row.baggage_info || null,
      boarding_time: row.boarding_time || null,
      seat_number: row.seat_number || null,
      seat_map_url: row.seat_map_url || null,
      duration_minutes: row.duration_minutes ?? computeDurationMinutes(row.departure_time, row.arrival_time),
      airline: row.airline || null,
      notes: row.notes || deriveFlightNotes(row)
    }));

  const scheduleItems = buildSchedulePlan(normalized.schedule_rows);
  const userAllocations = buildAllocationPlan();

  return {
    generatedAt: new Date().toISOString(),
    participantRows: normalized.participant_rows,
    documentRows: normalized.document_rows,
    skippedRows,
    uniqueYesUsers,
    userSubmissions,
    flights,
    scheduleRows: normalized.schedule_rows,
    scheduleItems,
    userAllocations
  };
}

function makeSkippedRow(lineNumber, row, reason, detail = "") {
  return {
    participant_row: lineNumber,
    employee_name: row.employee_name,
    email: row.primary_email,
    rsvp: row.rsvp,
    reason,
    detail
  };
}

function derivePassportStatus(value) {
  const normalized = normalizeStatus(value);
  if (normalized === "SUBMITTED" || normalized === "WAITING") {
    return normalized;
  }
  return null;
}

function deriveVisaStatus(row) {
  const direct = normalizeStatus(row?.visa_status);
  if (direct === "SUBMITTED" || direct === "WAITING" || direct === "APPROVED" || direct === "REJECTED") {
    return direct;
  }
  return null;
}

function scoreDocumentRow(row) {
  let score = 0;
  if (row.passport_status === "SUBMITTED") score += 4;
  if (row.passport_status === "WAITING") score += 2;
  if (row.visa_status) score += 2;
  if (row.photoshoot_slot) score += 1;
  if (row.row_no) score += 0.001 * row.row_no;
  return score;
}

function buildSchedulePlan(scheduleRows) {
  const readyRows = [];
  const unavailableRows = [];

  for (const row of scheduleRows) {
    if (!row.day_number || !row.title) continue;

    if (!row.time_block) {
      unavailableRows.push({
        ...row,
        reason: "missing_explicit_time_block"
      });
      continue;
    }

    readyRows.push({
      id: deterministicUuid(`schedule-item:lijiang-2026:${row.day_number}:${row.time_block}:${row.title}`),
      day_number: row.day_number,
      time_block: row.time_block,
      title: row.title,
      location: row.location || null,
      time_range: row.time_range || null,
      description: row.description || null,
      sort_order: row.sort_order ?? row.day_number * 100
    });
  }

  return {
    readyCount: readyRows.length,
    unavailableCount: unavailableRows.length,
    readyRows,
    unavailableRows
  };
}

function buildAllocationPlan() {
  return {
    readyCount: 0,
    unavailableCount: 1,
    readyRows: [],
    unavailableRows: [
      {
        reason: "missing_explicit_flight_bus_room_columns"
      }
    ]
  };
}

async function precreateUsers({ supabase, users }) {
  const authUsersByEmail = await listAllAuthUsersByEmail(supabase);
  const profilesByEmail = await loadProfilesByEmail(supabase, users.map((user) => user.email));
  const roleByUserId = await loadRolesByUserId(
    supabase,
    Array.from(new Set(Object.values(profilesByEmail).map((profile) => profile.id).filter(Boolean)))
  );

  const result = {
    processed: users.length,
    createdAuthUsers: 0,
    reusedExistingUsers: 0,
    syncedProfiles: 0,
    insertedRoles: 0,
    preservedAdminRoles: 0
  };

  for (const user of users) {
    let userId = profilesByEmail[user.email]?.id ?? authUsersByEmail.get(user.email)?.id ?? null;

    if (!userId) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        email_confirm: true,
        user_metadata: {
          name: user.employee_name || null,
          full_name: user.employee_name || null
        }
      });

      if (error) {
        throw new Error(`Failed to create auth user for ${user.email}: ${error.message}`);
      }

      userId = data.user?.id ?? null;
      if (!userId) {
        throw new Error(`Supabase did not return a user id for ${user.email}.`);
      }

      result.createdAuthUsers += 1;
    } else {
      result.reusedExistingUsers += 1;

      const { error } = await supabase.auth.admin.updateUserById(userId, {
        email_confirm: true,
        user_metadata: {
          name: user.employee_name || null,
          full_name: user.employee_name || null
        }
      });

      if (error) {
        throw new Error(`Failed to update auth user ${user.email}: ${error.message}`);
      }
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        email: user.email,
        display_name: user.employee_name || null
      },
      {
        onConflict: "id"
      }
    );

    if (profileError) {
      throw new Error(`Failed to upsert profile for ${user.email}: ${profileError.message}`);
    }
    result.syncedProfiles += 1;

    const existingRole = roleByUserId.get(userId);
    if (!existingRole) {
      const { error: roleError } = await supabase.from("user_roles").upsert(
        {
          user_id: userId,
          role: "user"
        },
        {
          onConflict: "user_id"
        }
      );

      if (roleError) {
        throw new Error(`Failed to insert role for ${user.email}: ${roleError.message}`);
      }
      result.insertedRoles += 1;
      roleByUserId.set(userId, "user");
    } else if (existingRole === "admin") {
      result.preservedAdminRoles += 1;
    }
  }

  return result;
}

async function applyCurrentSchema({ supabase, plan }) {
  const result = {
    flightsUpserted: 0,
    userSubmissionsUpserted: 0,
    userAllocationsUpserted: 0,
    scheduleItemsUpserted: 0,
    skippedAllocations: plan.userAllocations.unavailableCount,
    skippedScheduleItems: plan.scheduleItems.unavailableCount
  };

  if (plan.flights.length > 0) {
    const flightPayload = plan.flights.map((row) => ({
      code: row.code,
      direction: row.direction,
      origin_airport: row.origin_airport,
      destination_airport: row.destination_airport,
      airline: row.airline,
      departure_time: row.departure_time,
      arrival_time: row.arrival_time,
      departure_terminal: row.departure_terminal,
      arrival_terminal: row.arrival_terminal,
      departure_gate: row.departure_gate,
      arrival_gate: row.arrival_gate,
      baggage_info: row.baggage_info,
      duration_minutes: row.duration_minutes,
      boarding_time: row.boarding_time,
      seat_number: row.seat_number,
      seat_map_url: row.seat_map_url,
      notes: row.notes
    }));

    const { error } = await supabase.from("flights").upsert(flightPayload, { onConflict: "code" });
    if (error) {
      throw new Error(`Failed to upsert flights: ${error.message}`);
    }
    result.flightsUpserted = flightPayload.length;
  }

  const profilesByEmail = await loadProfilesByEmail(
    supabase,
    plan.userSubmissions.map((row) => row.email)
  );

  const submissionPayload = plan.userSubmissions
    .map((row) => {
      const profile = profilesByEmail[row.email];
      if (!profile?.id) return null;
      return {
        user_id: profile.id,
        passport_status: row.passport_status,
        visa_status: row.visa_status,
        required_documents_status: row.required_documents_status,
        dietary_notes: row.dietary_notes,
        notes: row.notes
      };
    })
    .filter(Boolean);

  if (submissionPayload.length > 0) {
    const { error } = await supabase.from("user_submissions").upsert(submissionPayload, {
      onConflict: "user_id"
    });
    if (error) {
      throw new Error(`Failed to upsert user submissions: ${error.message}`);
    }
    result.userSubmissionsUpserted = submissionPayload.length;
  }

  if (plan.userAllocations.readyRows.length > 0) {
    const { error } = await supabase.from("user_allocations").upsert(plan.userAllocations.readyRows, {
      onConflict: "user_id"
    });
    if (error) {
      throw new Error(`Failed to upsert user allocations: ${error.message}`);
    }
    result.userAllocationsUpserted = plan.userAllocations.readyRows.length;
  }

  if (plan.scheduleItems.readyRows.length > 0) {
    const { error } = await supabase.from("schedule_items").upsert(plan.scheduleItems.readyRows, {
      onConflict: "id"
    });
    if (error) {
      throw new Error(`Failed to upsert schedule items: ${error.message}`);
    }
    result.scheduleItemsUpserted = plan.scheduleItems.readyRows.length;
  }

  return result;
}

async function listAllAuthUsersByEmail(supabase) {
  const usersByEmail = new Map();
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage
    });

    if (error) {
      throw new Error(`Failed to list auth users: ${error.message}`);
    }

    const users = data?.users ?? [];
    for (const user of users) {
      const email = sanitizeEmail(user.email);
      if (!email) continue;
      usersByEmail.set(email, user);
    }

    if (users.length < perPage) break;
    page += 1;
  }

  return usersByEmail;
}

async function loadProfilesByEmail(supabase, emails) {
  const result = {};
  for (const chunk of chunkArray(Array.from(new Set(emails.filter(Boolean))), 100)) {
    const { data, error } = await supabase.from("profiles").select("id,email").in("email", chunk);
    if (error) {
      throw new Error(`Failed to load profiles: ${error.message}`);
    }
    for (const row of data ?? []) {
      result[sanitizeEmail(row.email)] = row;
    }
  }
  return result;
}

async function loadRolesByUserId(supabase, userIds) {
  const roles = new Map();
  for (const chunk of chunkArray(userIds.filter(Boolean), 100)) {
    const { data, error } = await supabase.from("user_roles").select("user_id,role").in("user_id", chunk);
    if (error) {
      throw new Error(`Failed to load user roles: ${error.message}`);
    }
    for (const row of data ?? []) {
      roles.set(row.user_id, row.role);
    }
  }
  return roles;
}

function chunkArray(items, size) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

function renderDryRun(plan) {
  const lines = [
    "# Lijiang Glean Import Dry Run",
    "",
    `Generated at: ${plan.generatedAt}`,
    "",
    "## User Precreate",
    "",
    `- YES rows accepted: ${plan.uniqueYesUsers.length}`,
    `- Rows skipped: ${plan.skippedRows.length}`,
    "",
    "## User Submission Mapping",
    "",
    `- required_documents_status from participant table: ${plan.userSubmissions.length} rows`,
    `- passport_status resolved from document table: ${plan.userSubmissions.filter((row) => row.passport_status).length} rows`,
    `- visa_status resolved from explicit source: ${plan.userSubmissions.filter((row) => row.visa_status).length} rows`,
    ""
  ];

  if (plan.userSubmissions.every((row) => row.visa_status === null)) {
    lines.push("- visa_status left null for all users because no explicit visa status column/value was supplied in normalized input.");
    lines.push("");
  }

  lines.push("## Flights");
  lines.push("");
  for (const row of plan.flights) {
    lines.push(
      `- ${row.code}: ${row.direction} ${row.origin_airport} -> ${row.destination_airport} ` +
        `(${row.departure_time} to ${row.arrival_time})`
    );
  }
  lines.push("");
  lines.push("## Allocations");
  lines.push("");
  lines.push(
    plan.userAllocations.readyCount > 0
      ? `- Ready rows: ${plan.userAllocations.readyCount}`
      : "- Unavailable: no explicit flight/bus/room assignment rows were provided."
  );
  lines.push("");
  lines.push("## Schedule");
  lines.push("");
  lines.push(
    plan.scheduleItems.readyCount > 0
      ? `- Ready schedule items: ${plan.scheduleItems.readyCount}`
      : "- Day summaries were extracted, but schedule_items apply is withheld because explicit time_block values are missing."
  );
  lines.push("");
  lines.push("## Extracted Day Summaries");
  lines.push("");
  for (const row of plan.scheduleRows) {
    lines.push(`- Day ${row.day_number} (${row.date_label}): ${row.title}`);
  }
  lines.push("");
  lines.push("## First 10 Users");
  lines.push("");
  for (const row of plan.uniqueYesUsers.slice(0, 10)) {
    lines.push(`- ${row.employee_name} <${row.email}>`);
  }
  lines.push("");

  return `${lines.join("\n")}\n`;
}

function renderSql(plan) {
  const lines = [
    "-- Generated by scripts/import-lijiang-glean.mjs",
    `-- Generated at ${plan.generatedAt}`,
    "-- Review before executing in production.",
    "",
    "-- Flights",
    "insert into public.flights (code, direction, origin_airport, destination_airport, airline, departure_time, arrival_time, departure_terminal, arrival_terminal, departure_gate, arrival_gate, baggage_info, duration_minutes, boarding_time, seat_number, seat_map_url, notes)",
    "values"
  ];

  lines.push(
    plan.flights
      .map(
        (row) =>
          `  (${sqlText(row.code)}, ${sqlText(row.direction)}, ${sqlText(row.origin_airport)}, ${sqlText(
            row.destination_airport
          )}, ${sqlNullableText(row.airline)}, ${sqlText(row.departure_time)}, ${sqlText(
            row.arrival_time
          )}, ${sqlNullableText(row.departure_terminal)}, ${sqlNullableText(row.arrival_terminal)}, ${sqlNullableText(
            row.departure_gate
          )}, ${sqlNullableText(row.arrival_gate)}, ${sqlNullableText(row.baggage_info)}, ${sqlNullableNumber(
            row.duration_minutes
          )}, ${sqlNullableText(row.boarding_time)}, ${sqlNullableText(row.seat_number)}, ${sqlNullableText(
            row.seat_map_url
          )}, ${sqlNullableText(row.notes)})`
      )
      .join(",\n")
  );
  lines.push("on conflict (code) do update set");
  lines.push("  direction = excluded.direction,");
  lines.push("  origin_airport = excluded.origin_airport,");
  lines.push("  destination_airport = excluded.destination_airport,");
  lines.push("  airline = excluded.airline,");
  lines.push("  departure_time = excluded.departure_time,");
  lines.push("  arrival_time = excluded.arrival_time,");
  lines.push("  departure_terminal = excluded.departure_terminal,");
  lines.push("  arrival_terminal = excluded.arrival_terminal,");
  lines.push("  departure_gate = excluded.departure_gate,");
  lines.push("  arrival_gate = excluded.arrival_gate,");
  lines.push("  baggage_info = excluded.baggage_info,");
  lines.push("  duration_minutes = excluded.duration_minutes,");
  lines.push("  boarding_time = excluded.boarding_time,");
  lines.push("  seat_number = excluded.seat_number,");
  lines.push("  seat_map_url = excluded.seat_map_url,");
  lines.push("  notes = excluded.notes;");
  lines.push("");
  lines.push("-- User submissions");
  lines.push("with source (email, passport_status, visa_status, required_documents_status, dietary_notes, notes) as (");
  lines.push("  values");
  lines.push(
    plan.userSubmissions
      .map(
        (row) =>
          `    (${sqlText(row.email)}, ${sqlNullableText(row.passport_status)}, ${sqlNullableText(
            row.visa_status
          )}, ${sqlNullableText(row.required_documents_status)}, ${sqlNullableText(
            row.dietary_notes
          )}, ${sqlNullableText(row.notes)})`
      )
      .join(",\n")
  );
  lines.push(")");
  lines.push("insert into public.user_submissions (user_id, passport_status, visa_status, required_documents_status, dietary_notes, notes)");
  lines.push("select p.id, source.passport_status, source.visa_status, source.required_documents_status, source.dietary_notes, source.notes");
  lines.push("from source");
  lines.push("join public.profiles p on lower(p.email) = source.email");
  lines.push("on conflict (user_id) do update set");
  lines.push("  passport_status = excluded.passport_status,");
  lines.push("  visa_status = excluded.visa_status,");
  lines.push("  required_documents_status = excluded.required_documents_status,");
  lines.push("  dietary_notes = excluded.dietary_notes,");
  lines.push("  notes = excluded.notes;");
  lines.push("");
  lines.push("-- User allocations");
  if (plan.userAllocations.readyCount === 0) {
    lines.push(
      "-- Not generated: explicit outbound/return flight codes or bus/room assignments were not present in normalized input."
    );
  }
  lines.push("");
  lines.push("-- Schedule items");
  if (plan.scheduleItems.readyCount === 0) {
    lines.push(
      "-- Not generated: extracted day summaries do not include explicit public.time_block values required by public.schedule_items."
    );
  }
  lines.push("");
  return `${lines.join("\n")}\n`;
}

function renderSkippedCsv(rows) {
  const header = ["participant_row", "employee_name", "email", "rsvp", "reason", "detail"];
  const body = rows.map((row) =>
    [
      row.participant_row,
      row.employee_name,
      row.email,
      row.rsvp,
      row.reason,
      row.detail
    ]
      .map(csvCell)
      .join(",")
  );
  return `${header.join(",")}\n${body.join("\n")}\n`;
}

function csvCell(value) {
  const raw = String(value ?? "");
  if (!/[,"\n]/u.test(raw)) return raw;
  return `"${raw.replaceAll('"', '""')}"`;
}

function sqlText(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function sqlNullableText(value) {
  return value === null || value === undefined || value === "" ? "null" : sqlText(value);
}

function sqlNullableNumber(value) {
  return value === null || value === undefined || value === "" ? "null" : String(value);
}

function computeDurationMinutes(departureTime, arrivalTime) {
  if (!departureTime || !arrivalTime) return null;

  const departureMs = new Date(departureTime).getTime();
  const arrivalMs = new Date(arrivalTime).getTime();
  if (!Number.isFinite(departureMs) || !Number.isFinite(arrivalMs)) return null;

  const durationMinutes = Math.round((arrivalMs - departureMs) / 60000);
  return durationMinutes >= 0 ? durationMinutes : null;
}

function deriveFlightNotes(row) {
  if (!row?.code) return null;

  const staticNotes = {
    VJ272: "Outbound leg 1 - transit Hai Phong",
    "8L876": "Outbound leg 2 - arrive Lijiang",
    "8L875": "Return leg 1 - transit Hai Phong",
    VJ277: "Return leg 2 - arrive Ho Chi Minh City"
  };

  return staticNotes[row.code] ?? null;
}

function deterministicUuid(value) {
  const hash = crypto.createHash("sha1").update(value).digest("hex").slice(0, 32);
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
}

function printSummary(mode, summary) {
  console.log(
    JSON.stringify(
      {
        mode,
        outputDir,
        ...summary
      },
      null,
      2
    )
  );
}
