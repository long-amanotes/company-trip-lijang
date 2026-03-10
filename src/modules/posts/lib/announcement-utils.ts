import type {
  AnnouncementContentFormat,
  AnnouncementMentionDirectoryEntry,
  AnnouncementTeamRow
} from "@/modules/posts/types/post.types";

const EMOJI_SHORTCODE_MAP: Record<string, string> = {
  airplane: "✈️",
  alarm_clock: "⏰",
  camera_with_flash: "📸",
  dress: "👔",
  identification_card: "🪪",
  loading: "⏳",
  "pepe-love": "🥰",
  pepe: "🐸",
  point_right: "👉",
  pushpin: "📌",
  round_pushpin: "📍",
  snow_capped_mountain: "🏔️",
  sparkles: "✨",
  warning: "⚠️",
  white_check_mark: "✅"
};

const SLACK_LINK_WITH_LABEL_PATTERN = /<((?:https?:\/\/|mailto:)[^>|]+)\|([^>]+)>/gi;
const SLACK_LINK_PATTERN = /<((?:https?:\/\/|mailto:)[^>]+)>/gi;
const INLINE_LABEL_URL_PATTERN = /\[([^\]\n]+)\]\s*(?:,|:)\s*(https?:\/\/[^\s<]+)/gi;
const LINK_ALIAS_DEFINITION_PATTERN = /^([A-Z0-9_ ]{3,}):\s*(https?:\/\/[^\s<]+)\s*$/gm;
const BRACKETED_ALIAS_PATTERN = /\[([^\]\n]+)\](?!\()/g;
const PROTECTED_LINK_SEGMENT_PATTERN = /\[[^\]\n]+\]\([^)]+\)|<((?:https?:\/\/|mailto:)[^>]+)>|https?:\/\/[^\s<)]+/gi;
const SLACK_HEADER_LINE_PATTERN = /^\s*.+\[[0-9]{1,2}:\d{2}\s?(?:AM|PM)\]\s*-\s*.+$/i;
const STRIKETHROUGH_PATTERN = /~([^~\n]+)~/g;
const URL_PATTERN = /https?:\/\/[^\s<)]+/gi;
const LIJIANG_SHARED_DOC_URL =
  "https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353";
const DEFAULT_TEAM_HANDLES = [
  "people_culture",
  "bod_support",
  "data_insights",
  "licensing",
  "marketing",
  "falas",
  "tech",
  "game_liveops",
  "game_coe",
  "game_new_games",
  "pc_comm"
];
const DEFAULT_LINK_ALIASES = [
  ["LINK_INFO_DECK", LIJIANG_SHARED_DOC_URL],
  ["PARTICIPANT LIST", LIJIANG_SHARED_DOC_URL]
] as const;

export type AnnouncementMention = `channel:${string}` | `team:${string}` | `person:${string}`;

export type LinkPreviewPayload = {
  description: string | null;
  imageUrl: string | null;
  siteName: string | null;
  title: string;
  url: string;
};

type LinkAliasEntry = {
  labels: Set<string>;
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

function trimTrailingUrlPunctuation(value: string) {
  return value.replace(/[),.;!?]+$/, "");
}

function normalizeLinkAliasKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function upsertLinkAlias(aliases: Map<string, LinkAliasEntry>, label: string, rawUrl: string) {
  const key = normalizeLinkAliasKey(label);
  const normalizedLabel = label.trim();

  if (!key || !normalizedLabel) {
    return;
  }

  const url = trimTrailingUrlPunctuation(rawUrl);
  const existing = aliases.get(key);

  if (existing) {
    existing.url = url;
    existing.labels.add(normalizedLabel);
    return;
  }

  aliases.set(key, {
    labels: new Set([normalizedLabel]),
    url
  });
}

function collectLineLinkAliases(input: string, aliases: Map<string, LinkAliasEntry>) {
  return input
    .replace(LINK_ALIAS_DEFINITION_PATTERN, (_, label: string, rawUrl: string) => {
      upsertLinkAlias(aliases, label, rawUrl);
      return "";
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function seedDefaultLinkAliases(aliases: Map<string, LinkAliasEntry>) {
  DEFAULT_LINK_ALIASES.forEach(([label, url]) => {
    upsertLinkAlias(aliases, label, url);
  });
}

function normalizeInlineLabelUrls(input: string, aliases?: Map<string, LinkAliasEntry>) {
  return input.replace(INLINE_LABEL_URL_PATTERN, (_, label: string, rawUrl: string) => {
    if (aliases) {
      upsertLinkAlias(aliases, label, rawUrl);
    }
    const url = trimTrailingUrlPunctuation(rawUrl);
    const trailingText = rawUrl.slice(url.length);
    return `[${label}](${url})${trailingText}`;
  });
}

function replaceBracketedLinkAliases(input: string, aliases: Map<string, LinkAliasEntry>) {
  return input.replace(BRACKETED_ALIAS_PATTERN, (match, label: string) => {
    const url = aliases.get(normalizeLinkAliasKey(label))?.url;
    return url ? `[${label}](${url})` : match;
  });
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceBareTextLinkAliases(input: string, aliases: Map<string, LinkAliasEntry>) {
  const labels = Array.from(
    new Set(
      Array.from(aliases.values()).flatMap((entry) =>
        Array.from(entry.labels).filter((label) => label.length > 0)
      )
    )
  ).sort((left, right) => right.length - left.length);

  if (labels.length === 0) {
    return input;
  }

  const protectedSegments: string[] = [];
  let text = input.replace(PROTECTED_LINK_SEGMENT_PATTERN, (match) => {
    const placeholder = `__ANNOUNCEMENT_PROTECTED_${protectedSegments.length}__`;
    protectedSegments.push(match);
    return placeholder;
  });

  for (const label of labels) {
    const url = aliases.get(normalizeLinkAliasKey(label))?.url;
    if (!url) {
      continue;
    }

    const pattern = new RegExp(`(^|[^\\w])(${escapeRegExp(label)})(?=$|[^\\w])`, "gi");
    text = text.replace(pattern, (_, prefix: string, phrase: string) => `${prefix}[${phrase}](${url})`);
  }

  return text.replace(/__ANNOUNCEMENT_PROTECTED_(\d+)__/g, (_, index: string) => {
    return protectedSegments[Number(index)] ?? "";
  });
}

function normalizeMarkdownLinks(input: string) {
  const aliases = new Map<string, LinkAliasEntry>();
  seedDefaultLinkAliases(aliases);
  const withSlackLinks = normalizeSlackLinks(input);
  const withoutAliasDefinitionLines = collectLineLinkAliases(withSlackLinks, aliases);
  const withInlineAliasLinks = normalizeInlineLabelUrls(withoutAliasDefinitionLines, aliases);
  const withBracketedAliases = replaceBracketedLinkAliases(withInlineAliasLinks, aliases);
  return replaceBareTextLinkAliases(withBracketedAliases, aliases);
}

function normalizeMentionToken(value: string) {
  return value
    .trim()
    .replace(/[.,;!?]+$/, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

type ResolvedMention = {
  href: string;
  id: string;
  key: AnnouncementMention;
  label: string;
  token: string;
};

function buildResolvedMentions(directory: AnnouncementMentionDirectoryEntry[]) {
  const byToken = new Map<string, ResolvedMention>();

  byToken.set("channel", {
    id: "broadcast-channel",
    token: "channel",
    label: "@channel",
    href: "mention://channel/all",
    key: "channel:all"
  });
  byToken.set("everyone", {
    id: "broadcast-everyone",
    token: "everyone",
    label: "@channel",
    href: "mention://channel/all",
    key: "channel:all"
  });
  byToken.set("here", {
    id: "broadcast-here",
    token: "here",
    label: "@channel",
    href: "mention://channel/all",
    key: "channel:all"
  });

  directory
    .filter((entry) => entry.isActive)
    .forEach((entry) => {
      const token = normalizeMentionToken(entry.handle);
      const label = entry.label.trim() || `@${entry.handle.trim()}`;
      const key =
        entry.entityType === "person"
          ? (`person:${entry.profileId ?? entry.id}` as AnnouncementMention)
          : (`team:${entry.team?.handle ?? token.replace(/\s+/g, "_")}` as AnnouncementMention);

      if (!token) {
        return;
      }

      byToken.set(token, {
        id: entry.id,
        token,
        label,
        href: `mention://entry/${entry.id}`,
        key
      });
    });

  DEFAULT_TEAM_HANDLES.forEach((handle) => {
    if (byToken.has(handle)) {
      return;
    }

    byToken.set(handle, {
      id: `fallback-${handle}`,
      token: handle,
      label: `@${handle}`,
      href: `mention://team/${handle}`,
      key: `team:${handle}`
    });
  });

  return Array.from(byToken.values()).sort((left, right) => right.token.length - left.token.length);
}

function createMentionPattern(directory: AnnouncementMentionDirectoryEntry[]) {
  const mentions = buildResolvedMentions(directory);
  if (mentions.length === 0) {
    return null;
  }

  return {
    mentions,
    pattern: new RegExp(`(^|[^\\w.])@(${mentions.map((mention) => escapeRegExp(mention.token)).join("|")})(?=$|[^\\w])`, "giu")
  };
}

export function extractAnnouncementMentions(input: string, directory: AnnouncementMentionDirectoryEntry[] = []) {
  const mentionPattern = createMentionPattern(directory);
  if (!mentionPattern) {
    return [];
  }

  const mentions = new Set<AnnouncementMention>();
  const byToken = new Map(mentionPattern.mentions.map((mention) => [mention.token, mention]));

  input.replace(mentionPattern.pattern, (_, __: string, rawHandle: string) => {
    const resolved = byToken.get(normalizeMentionToken(rawHandle));
    if (resolved) {
      mentions.add(resolved.key);
    }

    return _;
  });

  return Array.from(mentions).sort();
}

function normalizeMentionsToMarkdown(input: string, directory: AnnouncementMentionDirectoryEntry[] = []) {
  const mentionPattern = createMentionPattern(directory);
  if (!mentionPattern) {
    return input;
  }

  const byToken = new Map(mentionPattern.mentions.map((mention) => [mention.token, mention]));

  return input.replace(mentionPattern.pattern, (_, prefix: string, rawHandle: string) => {
    const resolved = byToken.get(normalizeMentionToken(rawHandle));
    return resolved ? `${prefix}[${resolved.label}](${resolved.href})` : `${prefix}@${rawHandle}`;
  });
}

export function normalizeAnnouncementText(
  input: string,
  contentFormat: AnnouncementContentFormat,
  directory: AnnouncementMentionDirectoryEntry[] = []
) {
  const normalizedInput = input.replace(/\r\n/g, "\n").trim();
  const withLinks = contentFormat === "mrkdwn" ? normalizeMarkdownLinks(normalizedInput) : normalizeSlackLinks(normalizedInput);
  const withEmoji = replaceEmojiShortcodes(withLinks);

  if (contentFormat === "plain_text") {
    return withEmoji;
  }

  return normalizeMentionsToMarkdown(withEmoji.replace(STRIKETHROUGH_PATTERN, "~~$1~~"), directory);
}

export function extractFirstAnnouncementUrl(input: string) {
  const normalized = normalizeMarkdownLinks(input);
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
  const initialContentIndex = lines.findIndex((line) => line.trim().length > 0);

  const firstContentIndex =
    initialContentIndex !== -1 && SLACK_HEADER_LINE_PATTERN.test(lines[initialContentIndex] ?? "")
      ? lines.findIndex((line, index) => index > initialContentIndex && line.trim().length > 0)
      : initialContentIndex;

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

export function buildAnnouncementTeamIdLookup(teams: AnnouncementTeamRow[]) {
  return new Map(teams.map((team) => [team.id, team]));
}

export function buildAnnouncementMentionLookup(entries: AnnouncementMentionDirectoryEntry[]) {
  return new Map(entries.map((entry) => [entry.id, entry]));
}
