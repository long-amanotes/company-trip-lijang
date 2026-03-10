import { afterEach, describe, expect, it } from "vitest";

import i18n from "@/i18n";
import { getLocalizedLocationName } from "@/modules/journey/lib/journeyLocale";
import { resolveSummary } from "@/modules/journey/lib/journeySelectors";

describe("journey locale helpers", () => {
  afterEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("keeps airport names in English when the current language is English", async () => {
    await i18n.changeLanguage("en");

    expect(
      getLocalizedLocationName({
        name: "Tan Son Nhat International Airport",
        airport_code: "SGN",
      }),
    ).toBe("Tan Son Nhat International Airport");
  });

  it("uses Vietnamese airport aliases when the current language is Vietnamese", async () => {
    await i18n.changeLanguage("vi");

    expect(
      getLocalizedLocationName({
        name: "Tan Son Nhat International Airport",
        airport_code: "SGN",
      }),
    ).toBe("Sân bay Tân Sơn Nhất");
  });

  it("localizes the route summary fallback with the active language", async () => {
    await i18n.changeLanguage("en");
    expect(resolveSummary({ items: [] }).routeSummary).toBe("Journey overview");

    await i18n.changeLanguage("vi");
    expect(resolveSummary({ items: [] }).routeSummary).toBe("Tổng quan hành trình");
  });
});
