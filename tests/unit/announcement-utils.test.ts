import { describe, expect, it } from "vitest";

import {
  buildFallbackLinkPreview,
  extractAnnouncementMentions,
  extractFirstAnnouncementUrl,
  normalizeAnnouncementText,
  parseSlackAnnouncementImport
} from "@/modules/posts/lib/announcement-utils";

describe("announcement utils", () => {
  it("normalizes Slack mrkdwn into markdown-safe content", () => {
    const normalized = normalizeAnnouncementText(
      "Hi @channel\nSee <https://example.com|deck> and ping @pc_comm.\n> Stay ready.\n~Done~ :camera_with_flash:",
      "mrkdwn"
    );

    expect(normalized).toContain("[@channel](mention://channel/all)");
    expect(normalized).toContain("[deck](https://example.com)");
    expect(normalized).toContain("[@pc_comm](mention://team/pc_comm)");
    expect(normalized).toContain("> Stay ready.");
    expect(normalized).toContain("~~Done~~");
    expect(normalized).toContain("📸");
  });

  it("normalizes placeholder links into markdown links", () => {
    const normalized = normalizeAnnouncementText(
      "Chi tiet khung gio: [LINK_INFO_DECK], https://docs.google.com/spreadsheets/d/abc123/edit#gid=1",
      "mrkdwn"
    );

    expect(normalized).toContain("[LINK_INFO_DECK](https://docs.google.com/spreadsheets/d/abc123/edit#gid=1)");
  });

  it("extracts normalized mentions", () => {
    expect(extractAnnouncementMentions("Hi @channel and @pc_comm")).toEqual(["channel:all", "team:pc_comm"]);
  });

  it("extracts the first previewable URL from markdown or bare URLs", () => {
    expect(extractFirstAnnouncementUrl("Deck: [LINK](https://example.com/one) and https://example.com/two")).toBe("https://example.com/one");
  });

  it("builds a host-aware fallback preview for Google Sheets", () => {
    expect(
      buildFallbackLinkPreview("https://docs.google.com/spreadsheets/d/abc123/edit#gid=1")
    ).toEqual({
      description: "Open shared workspace document",
      imageUrl: null,
      siteName: "Google Workspace",
      title: "Google Sheets",
      url: "https://docs.google.com/spreadsheets/d/abc123/edit#gid=1"
    });
  });

  it("parses the first non-empty line as title when importing from Slack", () => {
    expect(
      parseSlackAnnouncementImport("\n\n[Trip Update]\n\nHello team")
    ).toEqual({
      title: "[Trip Update]",
      content: "Hello team"
    });
  });

  it("skips the copied Slack header metadata when importing", () => {
    expect(
      parseSlackAnnouncementImport("Michelle [3:57 PM] - Tuesday, March 3rd\n\n[Trip Update]\n\nHello team")
    ).toEqual({
      title: "[Trip Update]",
      content: "Hello team"
    });
  });
});
