import { describe, expect, it } from "vitest";

import {
  buildFallbackLinkPreview,
  extractAnnouncementMentions,
  extractFirstAnnouncementUrl,
  normalizeAnnouncementText,
  parseSlackAnnouncementImport
} from "@/modules/posts/lib/announcement-utils";

const LIJIANG_DOC_URL =
  "https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353";

describe("announcement utils", () => {
  const mentionDirectory = [
    {
      id: "person-michelle",
      handle: "Michelle",
      label: "@Michelle",
      entityType: "person",
      teamId: "team-pc",
      profileId: "profile-michelle",
      slackUserId: "U011Q5212R3",
      slackSubteamId: null,
      slackChannelId: null,
      title: "Communication and Culture Lead",
      summary: null,
      canonicalEmail: "ha.nguyen@amanotes.com",
      orgChartUrl: null,
      sortOrder: 0,
      isActive: true,
      createdAt: "2026-03-10T00:00:00.000Z",
      updatedAt: "2026-03-10T00:00:00.000Z",
      profile: {
        id: "profile-michelle",
        name: "Michelle",
        avatarUrl: null,
        email: "ha.nguyen@amanotes.com"
      },
      team: null
    },
    {
      id: "person-hanh",
      handle: "Minh Hanh",
      label: "@Minh Hanh",
      entityType: "person",
      teamId: "team-pc",
      profileId: "profile-hanh",
      slackUserId: "U073J7TDMQ8",
      slackSubteamId: null,
      slackChannelId: null,
      title: "Office Operations Specialist",
      summary: null,
      canonicalEmail: "hanh.lm@amanotes.com",
      orgChartUrl: null,
      sortOrder: 1,
      isActive: true,
      createdAt: "2026-03-10T00:00:00.000Z",
      updatedAt: "2026-03-10T00:00:00.000Z",
      profile: {
        id: "profile-hanh",
        name: "Hanh Le Minh",
        avatarUrl: null,
        email: "hanh.lm@amanotes.com"
      },
      team: null
    }
  ] as const;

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

  it("reuses same-body alias definitions for bare exact phrases", () => {
    const normalized = normalizeAnnouncementText(
      `Check PARTICIPANT LIST before departure.\nPARTICIPANT LIST: ${LIJIANG_DOC_URL}`,
      "mrkdwn"
    );

    expect(normalized).toContain(`Check [PARTICIPANT LIST](${LIJIANG_DOC_URL}) before departure.`);
    expect(normalized).not.toContain(`PARTICIPANT LIST: ${LIJIANG_DOC_URL}`);
  });

  it("links the built-in Lijiang doc aliases even without an inline definition", () => {
    const normalized = normalizeAnnouncementText(
      "Check PARTICIPANT LIST and [LINK_INFO_DECK] before departure.",
      "mrkdwn"
    );

    expect(normalized).toContain(`[PARTICIPANT LIST](${LIJIANG_DOC_URL})`);
    expect(normalized).toContain(`[LINK_INFO_DECK](${LIJIANG_DOC_URL})`);
  });

  it("does not relink existing markdown links or raw urls when alias phrases repeat", () => {
    const normalized = normalizeAnnouncementText(
      `PARTICIPANT LIST: ${LIJIANG_DOC_URL}\nExisting [PARTICIPANT LIST](https://example.com/list) stays put.\nReference url: https://example.com/PARTICIPANT-LIST`,
      "mrkdwn"
    );

    expect(normalized).toContain("[PARTICIPANT LIST](https://example.com/list)");
    expect(normalized).toContain("https://example.com/PARTICIPANT-LIST");
    expect(normalized).not.toContain(`[[PARTICIPANT LIST](${LIJIANG_DOC_URL})](https://example.com/list)`);
  });

  it("extracts normalized mentions", () => {
    expect(extractAnnouncementMentions("Hi @channel and @pc_comm")).toEqual(["channel:all", "team:pc_comm"]);
  });

  it("normalizes configured person mentions, including aliases with spaces", () => {
    const normalized = normalizeAnnouncementText("Ping @Michelle and @Minh Hanh", "mrkdwn", [...mentionDirectory]);

    expect(normalized).toContain("[@Michelle](mention://entry/person-michelle)");
    expect(normalized).toContain("[@Minh Hanh](mention://entry/person-hanh)");
    expect(extractAnnouncementMentions("Ping @Michelle and @Minh Hanh", [...mentionDirectory])).toEqual([
      "person:profile-hanh",
      "person:profile-michelle"
    ]);
  });

  it("normalizes raw Slack user and subteam mentions into CTA links", () => {
    const normalized = normalizeAnnouncementText(
      "Ping <@U011Q5212R3|Michelle> and <!subteam^S08UHTLJUCX|@pc_comm>",
      "mrkdwn",
      [
        ...mentionDirectory,
        {
          id: "team-pc-comm",
          handle: "pc_comm",
          label: "@pc_comm",
          entityType: "team",
          teamId: "team-pc",
          profileId: null,
          slackUserId: null,
          slackSubteamId: "S08UHTLJUCX",
          slackChannelId: null,
          title: null,
          summary: null,
          canonicalEmail: "pc@amanotes.com",
          orgChartUrl: null,
          sortOrder: 2,
          isActive: true,
          createdAt: "2026-03-10T00:00:00.000Z",
          updatedAt: "2026-03-10T00:00:00.000Z",
          profile: null,
          team: null
        }
      ]
    );

    expect(normalized).toContain("[@Michelle](mention://entry/person-michelle)");
    expect(normalized).toContain("[@pc_comm](mention://entry/team-pc-comm)");
  });

  it("extracts mentions from raw Slack tokens", () => {
    const mentions = extractAnnouncementMentions("Ping <@U011Q5212R3|Michelle> and <!subteam^S08UHTLJUCX|@pc_comm>", [
      ...mentionDirectory,
      {
        id: "team-pc-comm",
        handle: "pc_comm",
        label: "@pc_comm",
        entityType: "team",
        teamId: "team-pc",
        profileId: null,
        slackUserId: null,
        slackSubteamId: "S08UHTLJUCX",
        slackChannelId: null,
        title: null,
        summary: null,
        canonicalEmail: "pc@amanotes.com",
        orgChartUrl: null,
        sortOrder: 2,
        isActive: true,
        createdAt: "2026-03-10T00:00:00.000Z",
        updatedAt: "2026-03-10T00:00:00.000Z",
        profile: null,
        team: null
      }
    ]);

    expect(mentions).toEqual(["person:profile-michelle", "team:pc_comm"]);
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
