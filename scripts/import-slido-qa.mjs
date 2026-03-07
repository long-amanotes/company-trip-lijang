#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

import { createClient } from "@supabase/supabase-js";

const SOURCE = "slido";

loadEnvFile(path.resolve(process.cwd(), ".env"));

const appUrl = getEnv("SLIDO_APP_URL", "https://app.sli.do");
const eventHash = getEnv("SLIDO_EVENT_HASH", "");
const providedEventUuid = getEnv("SLIDO_EVENT_UUID", "");
const slidoAccessToken = requireEnv("SLIDO_ACCESS_TOKEN");
const supabaseUrl = getEnv("SUPABASE_URL", getEnv("VITE_SUPABASE_URL", ""));
const supabaseServiceRoleKey = getEnv(
  "SUPABASE_SERVICE_ROLE_KEY",
  getEnv("SUPABASE_SERVICE_KEY", "")
);
const replyAuthorId = getEnv("SLIDO_IMPORT_REPLY_AUTHOR_ID", "").trim();
const fetchLimit = toInt(getEnv("SLIDO_IMPORT_LIMIT", "200"), 200);
const fetchSort = getEnv("SLIDO_IMPORT_SORT", "top");
const fetchPath = getEnv(
  "SLIDO_IMPORT_PATH",
  eventHash ? `/event/${eventHash}/live/questions` : ""
);

if (!supabaseUrl) {
  throw new Error("Missing SUPABASE_URL (or VITE_SUPABASE_URL) in env.");
}
if (!supabaseServiceRoleKey) {
  throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SERVICE_KEY) in env.");
}
if (!providedEventUuid && !eventHash) {
  throw new Error("Provide SLIDO_EVENT_UUID or SLIDO_EVENT_HASH.");
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const authHeaders = {
  Authorization: `Bearer ${slidoAccessToken}`
};

async function main() {
  const eventUuid = providedEventUuid || (await lookupEventUuidByHash(appUrl, eventHash));
  const eventMeta = await fetchJson(
    `${appUrl}/api/v0.5/events/${encodeURIComponent(eventUuid)}`,
    { headers: authHeaders }
  );

  const questionsPayload = await fetchQuestions({
    appUrl,
    eventUuid,
    limit: fetchLimit,
    sort: fetchSort,
    pathValue: fetchPath,
    headers: authHeaders
  });

  const normalizedQuestions = dedupeById(
    normalizeQuestions(questionsPayload).filter((item) => item.sourceQuestionId && item.content),
    "sourceQuestionId"
  );

  if (normalizedQuestions.length === 0) {
    console.log("No questions found in Slido payload.");
    return;
  }

  const questionIdToQaQuestionId = await upsertQuestions({
    eventUuid,
    normalizedQuestions
  });

  const normalizedReplies = dedupeById(
    normalizeReplies(normalizedQuestions).filter((item) => item.sourceReplyId && item.content),
    "sourceReplyId"
  );

  const replyStats = await upsertReplies({
    eventUuid,
    normalizedReplies,
    questionIdToQaQuestionId,
    replyAuthorId
  });

  console.log("Slido import complete.");
  console.log(
    JSON.stringify(
      {
        source: SOURCE,
        eventUuid,
        eventName: valueOrNull(eventMeta?.name),
        importedQuestions: normalizedQuestions.length,
        importedReplies: replyStats.importedReplies,
        stagedReplies: replyStats.stagedReplies,
        skippedReplies: replyStats.skippedReplies,
        notes:
          replyAuthorId.length > 0
            ? "Replies inserted into qa_replies using SLIDO_IMPORT_REPLY_AUTHOR_ID."
            : "Replies are staged in mapping table only. Set SLIDO_IMPORT_REPLY_AUTHOR_ID to insert into qa_replies."
      },
      null,
      2
    )
  );
}

async function lookupEventUuidByHash(baseUrl, hash) {
  const payload = await fetchJson(
    `${baseUrl}/api/v0.5/lookup/event/hash/${encodeURIComponent(hash)}`
  );
  const eventUuid = valueOrNull(payload?.eventUuid) || valueOrNull(payload?.eventId);
  if (!eventUuid) {
    throw new Error("Could not resolve event UUID from SLIDO_EVENT_HASH.");
  }
  return eventUuid;
}

async function fetchQuestions({ appUrl: baseUrl, eventUuid, limit, sort, pathValue, headers }) {
  const query = new URLSearchParams();
  query.set("is_public", "true");
  query.set("highlighted_first", "true");
  query.set("limit", String(limit));
  query.set("sort", sort);
  if (pathValue) query.set("path", pathValue);

  const url = `${baseUrl}/api/v0.5/events/${encodeURIComponent(eventUuid)}/questions?${query.toString()}`;
  return fetchJson(url, { headers });
}

function normalizeQuestions(payload) {
  const list = pickList(payload);
  const nowIso = new Date().toISOString();

  return list.map((item) => {
    const sourceQuestionId = valueOrNull(
      pick(item, ["event_question_id", "id", "uuid", "question_id"])
    );
    const content = valueOrNull(pick(item, ["text", "content", "question"])) || "";
    const guestNameRaw = valueOrNull(
      pick(item, [
        "author_name",
        "authorName",
        "author.display_name",
        "author.name",
        "user.name",
        "participant.name"
      ])
    );
    const isAnonymous = toBoolean(pick(item, ["is_anonymous", "isAnonymous"]), !guestNameRaw);
    const guestName = guestNameRaw || (isAnonymous ? "Anonymous" : "Slido Guest");

    const createdAt =
      toIsoTimestamp(pick(item, ["date_created", "created_at", "dateCreated", "createdAt"])) ||
      nowIso;
    const updatedAt =
      toIsoTimestamp(pick(item, ["date_updated", "updated_at", "dateUpdated", "updatedAt"])) ||
      createdAt;

    return {
      sourceQuestionId,
      content: content.trim(),
      guestName: guestName.trim().slice(0, 120),
      isAnonymous,
      isPinned: toBoolean(pick(item, ["is_pinned", "isPinned"]), false),
      isPublic: toBoolean(pick(item, ["is_public", "isPublic"]), true),
      createdAt,
      updatedAt,
      replies: pickList(
        pick(item, ["pinnedReplies", "pinned_replies", "replies", "answers"])
      ),
      sourcePayload: item
    };
  });
}

function normalizeReplies(normalizedQuestions) {
  const replies = [];
  const nowIso = new Date().toISOString();

  for (const question of normalizedQuestions) {
    for (const reply of question.replies) {
      const sourceReplyId = valueOrNull(
        pick(reply, ["event_reply_id", "id", "uuid", "reply_id"])
      );
      const content = valueOrNull(pick(reply, ["text", "content", "answer"])) || "";
      const createdAt =
        toIsoTimestamp(pick(reply, ["date_created", "created_at", "dateCreated", "createdAt"])) ||
        nowIso;
      const updatedAt =
        toIsoTimestamp(pick(reply, ["date_updated", "updated_at", "dateUpdated", "updatedAt"])) ||
        createdAt;

      replies.push({
        sourceReplyId,
        sourceQuestionId: question.sourceQuestionId,
        content: content.trim(),
        createdAt,
        updatedAt,
        sourcePayload: reply
      });
    }
  }

  return replies;
}

async function upsertQuestions({ eventUuid, normalizedQuestions }) {
  const sourceQuestionIds = normalizedQuestions.map((item) => item.sourceQuestionId);

  const existingMapRows = await selectRows(
    "external_qa_question_map",
    "source_question_id,qa_question_id",
    (query) =>
      query
        .eq("source", SOURCE)
        .eq("source_event_uuid", eventUuid)
        .in("source_question_id", sourceQuestionIds)
  );
  const existingMap = new Map(
    (existingMapRows || []).map((row) => [row.source_question_id, row.qa_question_id])
  );

  const questionIdToQaQuestionId = new Map();
  const questionMapUpserts = [];

  for (const question of normalizedQuestions) {
    const mappedQaQuestionId = existingMap.get(question.sourceQuestionId);

    let qaQuestionId = mappedQaQuestionId;
    if (qaQuestionId) {
      await executeSupabase(
        supabase
          .from("qa_questions")
          .update({
            content: question.content,
            is_anonymous: question.isAnonymous,
            is_pinned: question.isPinned,
            is_public: question.isPublic,
            guest_name: question.guestName,
            updated_at: question.updatedAt
          })
          .eq("id", qaQuestionId),
        `update qa_question ${qaQuestionId}`
      );
    } else {
      const inserted = await selectSingle(
        supabase
          .from("qa_questions")
          .insert({
            author_id: null,
            guest_email: null,
            guest_name: question.guestName,
            content: question.content,
            is_anonymous: question.isAnonymous,
            is_pinned: question.isPinned,
            is_public: question.isPublic,
            created_at: question.createdAt,
            updated_at: question.updatedAt
          })
          .select("id")
          .single(),
        `insert qa_question from source_question_id=${question.sourceQuestionId}`
      );
      qaQuestionId = inserted.id;
    }

    questionIdToQaQuestionId.set(question.sourceQuestionId, qaQuestionId);
    questionMapUpserts.push({
      source: SOURCE,
      source_event_uuid: eventUuid,
      source_question_id: question.sourceQuestionId,
      qa_question_id: qaQuestionId,
      source_payload: question.sourcePayload,
      imported_at: new Date().toISOString()
    });
  }

  if (questionMapUpserts.length > 0) {
    await executeSupabase(
      supabase
        .from("external_qa_question_map")
        .upsert(questionMapUpserts, {
          onConflict: "source,source_event_uuid,source_question_id"
        }),
      "upsert external_qa_question_map"
    );
  }

  return questionIdToQaQuestionId;
}

async function upsertReplies({
  eventUuid,
  normalizedReplies,
  questionIdToQaQuestionId,
  replyAuthorId
}) {
  if (normalizedReplies.length === 0) {
    return { importedReplies: 0, stagedReplies: 0, skippedReplies: 0 };
  }

  const sourceReplyIds = normalizedReplies.map((item) => item.sourceReplyId);

  const existingMapRows = await selectRows(
    "external_qa_reply_map",
    "source_reply_id,qa_reply_id",
    (query) =>
      query
        .eq("source", SOURCE)
        .eq("source_event_uuid", eventUuid)
        .in("source_reply_id", sourceReplyIds)
  );
  const existingMap = new Map(
    (existingMapRows || []).map((row) => [row.source_reply_id, row.qa_reply_id])
  );

  let importedReplies = 0;
  let stagedReplies = 0;
  let skippedReplies = 0;
  const replyMapUpserts = [];

  for (const reply of normalizedReplies) {
    const qaQuestionId = questionIdToQaQuestionId.get(reply.sourceQuestionId);
    if (!qaQuestionId) {
      skippedReplies += 1;
      continue;
    }

    const mappedQaReplyId = existingMap.get(reply.sourceReplyId);
    let qaReplyId = mappedQaReplyId || null;

    if (replyAuthorId) {
      if (qaReplyId) {
        await executeSupabase(
          supabase
            .from("qa_replies")
            .update({
              content: reply.content,
              updated_at: reply.updatedAt
            })
            .eq("id", qaReplyId),
          `update qa_reply ${qaReplyId}`
        );
      } else {
        const insertedReply = await selectSingle(
          supabase
            .from("qa_replies")
            .insert({
              question_id: qaQuestionId,
              parent_reply_id: null,
              author_id: replyAuthorId,
              content: reply.content,
              depth: 0,
              created_at: reply.createdAt,
              updated_at: reply.updatedAt
            })
            .select("id")
            .single(),
          `insert qa_reply from source_reply_id=${reply.sourceReplyId}`
        );
        qaReplyId = insertedReply.id;
      }
      importedReplies += 1;
    } else {
      stagedReplies += 1;
    }

    replyMapUpserts.push({
      source: SOURCE,
      source_event_uuid: eventUuid,
      source_reply_id: reply.sourceReplyId,
      source_question_id: reply.sourceQuestionId,
      qa_question_id: qaQuestionId,
      qa_reply_id: qaReplyId,
      source_payload: reply.sourcePayload,
      imported_at: new Date().toISOString()
    });
  }

  if (replyMapUpserts.length > 0) {
    await executeSupabase(
      supabase
        .from("external_qa_reply_map")
        .upsert(replyMapUpserts, {
          onConflict: "source,source_event_uuid,source_reply_id"
        }),
      "upsert external_qa_reply_map"
    );
  }

  return { importedReplies, stagedReplies, skippedReplies };
}

function pickList(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") {
    if (Array.isArray(value.items)) return value.items;
    if (Array.isArray(value.data)) return value.data;
    if (Array.isArray(value.questions)) return value.questions;
  }
  return [];
}

function pick(obj, keys) {
  for (const key of keys) {
    const value = getPath(obj, key);
    if (value !== undefined && value !== null) {
      return value;
    }
  }
  return undefined;
}

function getPath(obj, pathText) {
  const parts = pathText.split(".");
  let current = obj;
  for (const part of parts) {
    if (!current || typeof current !== "object") return undefined;
    current = current[part];
  }
  return current;
}

function toBoolean(value, fallback) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value > 0;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1") return true;
    if (normalized === "false" || normalized === "0") return false;
  }
  return fallback;
}

function toIsoTimestamp(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function valueOrNull(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text.length > 0 ? text : null;
}

function dedupeById(list, key) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const value = item?.[key];
    if (!value || seen.has(value)) continue;
    seen.add(value);
    result.push(item);
  }
  return result;
}

async function fetchJson(url, { headers = {}, method = "GET", body } = {}) {
  const response = await fetch(url, {
    method,
    headers: {
      Accept: "application/json",
      ...headers,
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status} for ${url} - ${responseText.slice(0, 500)}`
    );
  }
  try {
    return JSON.parse(responseText);
  } catch (error) {
    throw new Error(`Invalid JSON response from ${url}: ${String(error)}`);
  }
}

async function selectRows(tableName, selectText, buildQuery) {
  const query = buildQuery(supabase.from(tableName).select(selectText));
  const { data, error } = await query;
  if (error) {
    throw new Error(`[Supabase] select ${tableName}: ${error.message}`);
  }
  return data || [];
}

async function executeSupabase(promise, context) {
  const { error } = await promise;
  if (error) {
    throw new Error(`[Supabase] ${context}: ${error.message}`);
  }
}

async function selectSingle(promise, context) {
  const { data, error } = await promise;
  if (error) {
    throw new Error(`[Supabase] ${context}: ${error.message}`);
  }
  if (!data) {
    throw new Error(`[Supabase] ${context}: empty result`);
  }
  return data;
}

function requireEnv(name) {
  const value = getEnv(name, "");
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function getEnv(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === null || value.trim() === "") {
    return fallback;
  }
  return value.trim();
}

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/u);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const raw = trimmed.slice(eqIndex + 1).trim();
    if (!key) continue;
    if (process.env[key] !== undefined) continue;
    process.env[key] = stripQuotes(raw);
  }
}

function stripQuotes(value) {
  if (
    (value.startsWith("\"") && value.endsWith("\"")) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

main().catch((error) => {
  console.error("Slido import failed.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
