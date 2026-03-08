import { afterEach, describe, expect, it } from "vitest";

import {
  clearSessionStartedAt,
  hasSessionExceededMaxAge,
  readSessionStartedAt,
  seedSessionStartedAt,
  writeSessionStartedAt
} from "@/utility/auth-session-policy";

describe("auth session policy", () => {
  afterEach(() => {
    clearSessionStartedAt();
  });

  it("persists and clears the session start timestamp", () => {
    const now = Date.now();

    writeSessionStartedAt(now);
    expect(readSessionStartedAt()).toBe(now);

    clearSessionStartedAt();
    expect(readSessionStartedAt()).toBeNull();
  });

  it("seeds from last sign in when no timestamp exists", () => {
    const lastSignInAt = "2026-03-08T07:00:00.000Z";

    const seeded = seedSessionStartedAt(lastSignInAt);

    expect(seeded).toBe(Date.parse(lastSignInAt));
    expect(readSessionStartedAt()).toBe(Date.parse(lastSignInAt));
  });

  it("expires sessions after seven days", () => {
    const startedAt = Date.parse("2026-03-01T00:00:00.000Z");

    expect(hasSessionExceededMaxAge(startedAt, Date.parse("2026-03-07T23:59:59.999Z"))).toBe(false);
    expect(hasSessionExceededMaxAge(startedAt, Date.parse("2026-03-08T00:00:00.000Z"))).toBe(true);
  });
});
