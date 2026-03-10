function normalizeTrackerValue(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

export function isCompletedDocumentStatus(status: string | null | undefined) {
  const normalized = normalizeTrackerValue(status);

  if (!normalized) {
    return false;
  }

  return (
    normalized === "ready" ||
    normalized.includes("approved") ||
    normalized.includes("submitted") ||
    normalized.includes("complete") ||
    normalized.includes("not required")
  );
}

export function hasCompletedDocuments(
  passportStatus: string | null | undefined,
  visaStatus: string | null | undefined,
  requiredDocumentsStatus: string | null | undefined,
) {
  return (
    isCompletedDocumentStatus(passportStatus) &&
    isCompletedDocumentStatus(visaStatus) &&
    isCompletedDocumentStatus(requiredDocumentsStatus)
  );
}

export function shouldCountTrackerPageView(metadata: unknown) {
  if (typeof metadata !== "object" || metadata === null) {
    return true;
  }

  const source = normalizeTrackerValue((metadata as { source?: string | null }).source);
  return source !== "session_explorer_v2";
}

export function getMostRecentActivityTimestamp(
  ...timestamps: Array<string | null | undefined>
) {
  let latest: string | null = null;
  let latestMs = Number.NEGATIVE_INFINITY;

  for (const timestamp of timestamps) {
    if (!timestamp) {
      continue;
    }

    const value = new Date(timestamp).getTime();
    if (Number.isNaN(value) || value <= latestMs) {
      continue;
    }

    latest = timestamp;
    latestMs = value;
  }

  return latest;
}
