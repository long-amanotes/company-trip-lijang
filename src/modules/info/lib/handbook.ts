import type { Database } from "@/types/database";

type ContentBlockRow = Database["public"]["Tables"]["content_blocks"]["Row"];

const HANDBOOK_PREFIX = "handbook";

export const HANDBOOK_RESOURCE_LINKS = {
  slidesUrl: "https://docs.google.com/presentation/d/164gTNQvvvRuvyy08iG4JRMNd7xEXdKMFdPfE516YsFY/edit",
  tripInfoUrl: "https://docs.google.com/spreadsheets/d/1mzEV9zVcOn0d3LBg1jFk-Z_VBYXpcVi_5JhOP2bj_SM/edit#gid=1618300403",
  teamMapUrl:
    "https://www.google.com/maps/d/u/0/viewer?gidzl=yf1vC9aRC53yYteqcGqmLFg2UpI72MC5jjOjPTDQC0VYXIfirLqoNRxQSJoCKZfRwTnvEpLJldjIanuxMm&mid=1QN2AEFDxgXgIaNd2HTVj-sIGnvyHs50&ll=20.2954171440149%2C105.89022824999999&z=12",
  referenceUrl: "https://amanotes2022.wixsite.com/power-of-unity"
} as const;

const URL_REGEX = /https?:\/\/[^\s)]+/g;

function matchesHandbookGroup(value: string | null | undefined) {
  if (!value) {
    return false;
  }

  return value === HANDBOOK_PREFIX || value.startsWith(`${HANDBOOK_PREFIX}-`);
}

export function isHandbookBlock(block: ContentBlockRow) {
  return matchesHandbookGroup(block.category) || matchesHandbookGroup(block.slug);
}

export function isHandbookSlideBlock(block: ContentBlockRow) {
  if (!isHandbookBlock(block)) {
    return false;
  }

  return block.slug === "handbook-slide" || block.category === "handbook-slide";
}

export function getRenderableHandbookBlocks(blocks: ContentBlockRow[]) {
  return blocks.filter((block) => isHandbookBlock(block) && !isHandbookSlideBlock(block));
}

export function extractFirstUrl(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const matches = value.match(URL_REGEX);
  return matches?.[0] ?? null;
}

export function getHandbookSlideUrl(blocks: ContentBlockRow[]) {
  const slideBlock = blocks.find((block) => isHandbookSlideBlock(block));
  return extractFirstUrl(slideBlock?.content_markdown) ?? HANDBOOK_RESOURCE_LINKS.slidesUrl;
}

export function toGoogleSlidesEmbedUrl(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    const match = url.pathname.match(/\/presentation\/d\/([^/]+)/);

    if (!match) {
      return value;
    }

    const embedUrl = new URL(`https://docs.google.com/presentation/d/${match[1]}/embed`);
    embedUrl.searchParams.set("start", "false");
    embedUrl.searchParams.set("loop", "false");
    embedUrl.searchParams.set("delayms", "3000");
    return embedUrl.toString();
  } catch {
    return value;
  }
}
