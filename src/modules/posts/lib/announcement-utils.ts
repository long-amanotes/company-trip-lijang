import type { AnnouncementContentFormat, AnnouncementTeamRow } from "@/modules/posts/types/post.types";

const EMOJI_SHORTCODE_MAP: Record<string, string> = {
  airplane: "✈️",
  alarm_clock: "⏰",
  camera_with_flash: "📸",
  dress: "👔",
  "pepe-love": "🥰",
  point_right: "👉",
  round_pushpin: "📍",
  warning: "⚠️"
};

const MENTION_PATTERN = /(^|[^\w.])@([a-z][a-z0-9_.-]{1,79})/gi;
const SLACK_LINK_WITH_LABEL_PATTERN = /<((?:https?:\/\/|mailto:)[^>|]+)\|([^>]+)>/gi;
const SLACK_LINK_PATTERN = /<((?:https?:\/\/|mailto:)[^>]+)>/gi;
const STRIKETHROUGH_PATTERN = /~([^~\n]+)~/g;
const URL_PATTERN = /https?:\/\/[^\s<)]+/gi;

export type AnnouncementMention = `channel:${string}` | `team:${string}`;

export type LinkPreviewPayload = {
  description: string | null;
  imageUrl: string | null;
  siteName: string | null;
  title: string;
  url: string;
};

export function replaceEmojiShortcodes(input: string) {
  return input.replace(/:([a-z0-9_+-]+):/gi, (_, name: string) => EMOJI_SHORTCODE_MAP[name.toLowerCase()] ?? `:${name}:`);
}

function normalizeSlackLinks(input: string) {
  return input
    .replace(SLACK_LINK_WITH_LABEL_PATTERN, (_, url: string, label: string) => `[${label}](${url})`)
    .replace(SLACK_LINK_PATTERN, (_, url: string) => `<${url}>`);
}

function normalizeTeamHandle(value: string) {
  return value.trim().toLowerCase().replace(/[.,;!?]+$/, "");
}

export function extractAnnouncementMentions(input: string) {
  const mentions = new Set<AnnouncementMention>();

  input.replace(MENTION_PATTERN, (_, __: string, rawHandle: string) => {
    const handle = normalizeTeamHandle(rawHandle);

    if (handle === "channel" || handle === "everyone" || handle === "here") {
      mentions.add("channel:all");
      return _;
    }

    mentions.add(`team:${handle}`);
    return _;
  });

  return Array.from(mentions).sort();
}

function normalizeMentionsToMarkdown(input: string) {
  return input.replace(MENTION_PATTERN, (_, prefix: string, rawHandle: string) => {
    const handle = normalizeTeamHandle(rawHandle);
    const suffix = rawHandle.slice(handle.length);

    if (handle === "channel" || handle === "everyone" || handle === "here") {
      return `${prefix}[@channel](mention://channel/all)${suffix}`;
    }

    return `${prefix}[@${handle}](mention://team/${handle})${suffix}`;
  });
}

export function normalizeAnnouncementText(input: string, contentFormat: AnnouncementContentFormat) {
  const withLinks = normalizeSlackLinks(input.replace(/\r\n/g, "\n").trim());
  const withEmoji = replaceEmojiShortcodes(withLinks);

  if (contentFormat === "plain_text") {
    return withEmoji;
  }

  return normalizeMentionsToMarkdown(withEmoji.replace(STRIKETHROUGH_PATTERN, "~~$1~~"));
}

export function extractFirstAnnouncementUrl(input: string) {
  const normalized = normalizeSlackLinks(input);
  const match = normalized.match(URL_PATTERN);

  if (!match?.length) {
    return null;
  }

  const [firstUrl] = match;
  return firstUrl.replace(/[),.;!?]+$/, "");
}

function googleWorkspaceMeta(url: URL): LinkPreviewPayload | null {
  const host = url.hostname.toLowerCase();

  if (!host.endsWith("google.com")) {
    return null;
  }

  const pathname = url.pathname.toLowerCase();
  const type = pathname.includes("/spreadsheets/")
    ? "Google Sheets"
    : pathname.includes("/document/")
      ? "Google Docs"
      : pathname.includes("/presentation/")
        ? "Google Slides"
        : pathname.includes("/forms/")
          ? "Google Forms"
          : host === "drive.google.com"
            ? "Google Drive"
            : null;

  if (!type) {
    return null;
  }

  return {
    url: url.toString(),
    title: type,
    description: "Open shared workspace document",
    imageUrl: null,
    siteName: "Google Workspace"
  };
}

export function buildFallbackLinkPreview(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    const googlePreview = googleWorkspaceMeta(url);

    if (googlePreview) {
      return googlePreview;
    }

    return {
      url: url.toString(),
      title: url.hostname.replace(/^www\./, ""),
      description: url.pathname === "/" ? null : url.pathname,
      imageUrl: null,
      siteName: url.hostname.replace(/^www\./, "")
    } satisfies LinkPreviewPayload;
  } catch {
    return null;
  }
}

export function parseSlackAnnouncementImport(rawText: string) {
  const lines = rawText.replace(/\r\n/g, "\n").split("\n");
  const firstContentIndex = lines.findIndex((line) => line.trim().length > 0);

  if (firstContentIndex === -1) {
    return {
      content: "",
      title: ""
    };
  }

  const title = lines[firstContentIndex]?.trim() ?? "";
  const body = lines.slice(firstContentIndex + 1).join("\n").trim();

  return {
    content: body,
    title
  };
}

export function buildAnnouncementTeamLookup(teams: AnnouncementTeamRow[]) {
  return new Map(teams.map((team) => [team.handle.toLowerCase(), team]));
}
