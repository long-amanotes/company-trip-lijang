import { describe, expect, it } from "vitest";

import { getDesktopNavLinkClasses, getHeaderShellClasses } from "@/components/layout/app-header-styles";

describe("app header styles", () => {
  it("uses a full-width shell at the top of the page", () => {
    expect(getHeaderShellClasses(false)).toContain("top-0");
    expect(getHeaderShellClasses(false)).toContain("w-full");
  });

  it("shrinks into a floating shell after scrolling", () => {
    const classes = getHeaderShellClasses(true);
    expect(classes).toContain("top-3");
    expect(classes).toContain("rounded-[1.35rem]");
  });

  it("hides inactive desktop labels when scrolled", () => {
    expect(getDesktopNavLinkClasses(false, false)).toContain("p-2");
    expect(getDesktopNavLinkClasses(false, true)).toContain("px-3");
  });
});
