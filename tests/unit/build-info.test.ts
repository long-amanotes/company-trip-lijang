import { describe, expect, it, vi } from "vitest";

import {
  BUILD_TIME_ZONE,
  fetchLatestBuildInfo,
  formatBuildTimestamp,
  formatBuildVersion,
  formatDateCode,
  normalizeBuildInfo,
  parseBuildVersion,
} from "@/lib/build-info";

describe("build info helpers", () => {
  it("formats version suffixes using Vietnam time and zero-padded sequence", () => {
    const date = new Date("2026-03-12T18:15:30.000Z");

    expect(formatDateCode(date, BUILD_TIME_ZONE)).toBe("260313");
    expect(formatBuildVersion("0.0.1", "260313", 1)).toBe("0.0.1-26031301");
    expect(formatBuildTimestamp(date, BUILD_TIME_ZONE)).toBe("2026-03-13T01:15:30+07:00");
  });

  it("parses build versions back into structured metadata", () => {
    expect(parseBuildVersion("0.0.1-26031309")).toEqual({
      baseVersion: "0.0.1",
      dateCode: "260313",
      sequence: 9,
    });
    expect(parseBuildVersion("invalid")).toBeNull();
  });

  it("validates remote build metadata payloads", () => {
    expect(
      normalizeBuildInfo({
        version: "0.0.1-26031301",
        baseVersion: "0.0.1",
        dateCode: "260313",
        sequence: 1,
        channel: "production",
        builtAt: "2026-03-13T09:15:00+07:00",
        deploymentId: "dpl_123",
        commitSha: "abcdef1",
      }),
    ).toEqual({
      version: "0.0.1-26031301",
      baseVersion: "0.0.1",
      dateCode: "260313",
      sequence: 1,
      channel: "production",
      builtAt: "2026-03-13T09:15:00+07:00",
      deploymentId: "dpl_123",
      commitSha: "abcdef1",
    });
  });

  it("fails silently when remote build metadata cannot be fetched", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchLatestBuildInfo()).resolves.toBeNull();
  });
});
