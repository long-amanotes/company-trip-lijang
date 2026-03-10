import i18n from "@/i18n";
import type {
  JourneyItemStatus,
  JourneyItemType,
  JourneyLocation,
  JourneyScope,
  JourneyVersionStatus,
  TransportMode,
} from "@/modules/journey/types/journey.types";

function getLocale(): string {
  const lang = i18n.language?.split("-")[0] ?? "vi";
  return ["vi", "en"].includes(lang) ? lang : "vi";
}

const LOCATION_NAME_ALIASES_VI: Record<string, string> = {
  "Tan Son Nhat International Airport": "Sân bay Tân Sơn Nhất",
  "Cat Bi International Airport": "Sân bay Cát Bi",
  Lijiang: "Lệ Giang",
  "Lijiang Sanyi Airport": "Sân bay Lệ Giang Tam Nghĩa",
  "Lijiang Old Town": "Phố cổ Lệ Giang",
  "Old Town North Gate": "Cổng Bắc Phố cổ Lệ Giang",
  "Jade Dragon Snow Mountain": "Núi tuyết Ngọc Long",
  "Jade Dragon Snow Mountain base": "Chân núi tuyết Ngọc Long",
  "Shuhe Ancient Town": "Phố cổ Thúc Hà",
};

const AIRPORT_CODE_ALIASES_VI: Record<string, string> = {
  SGN: "Sân bay Tân Sơn Nhất",
  HPH: "Sân bay Cát Bi",
  LJG: "Sân bay Lệ Giang Tam Nghĩa",
};

export function getJourneyScopeLabel(scope: JourneyScope): string {
  const key = scope === "full-trip" ? "scope.fullTrip" : "scope.today";
  return i18n.t(`schedule:${key}`);
}

export function getJourneyVersionStatusLabel(status: JourneyVersionStatus | null | undefined): string {
  if (!status) return i18n.t("schedule:versionStatus.draft");
  const key = `versionStatus.${status}` as const;
  return i18n.t(`schedule:${key}`);
}

export function getJourneyTypeLabel(type: JourneyItemType): string {
  const key = `itemType.${type}` as const;
  return i18n.t(`schedule:${key}`);
}

export function getTransportModeLabel(mode: TransportMode | null | undefined): string | null {
  if (!mode) return null;
  const key = `transportMode.${mode}` as const;
  return i18n.t(`flights:${key}`);
}

export function getJourneyStatusLabel(status: JourneyItemStatus): string {
  if (!status) return i18n.t("flights:status.planned");
  const key = `status.${status}` as const;
  return i18n.t(`flights:${key}`);
}

export function getLocalizedLocationName(location: Pick<JourneyLocation, "name" | "airport_code"> | null | undefined): string | null {
  if (!location) return null;
  const isVi = getLocale() === "vi";
  if (isVi && location.airport_code && AIRPORT_CODE_ALIASES_VI[location.airport_code]) {
    return AIRPORT_CODE_ALIASES_VI[location.airport_code];
  }
  if (isVi && LOCATION_NAME_ALIASES_VI[location.name]) {
    return LOCATION_NAME_ALIASES_VI[location.name];
  }
  return location.name;
}

export function getLocalizedTimeBlockLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  const key = `timeBlock.${value}` as const;
  const t = i18n.t(`schedule:${key}`);
  return t !== key ? t : value;
}

export function formatJourneyDateTime(value: string | null | undefined): string {
  if (!value) return i18n.t("schedule:noTime");
  const locale = getLocale() === "vi" ? "vi-VN" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export function formatJourneyDuration(value: number | null | undefined): string {
  if (!value || value <= 0) return i18n.t("schedule:noDuration");
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  if (hours > 0) {
    return i18n.t("schedule:durationHoursMinutes", { hours, minutes });
  }
  return i18n.t("schedule:durationMinutes", { minutes });
}
