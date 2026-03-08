import { describe, expect, it } from "vitest";

import { getDesktopNavLinkClasses, getHeaderInnerClasses, getHeaderShellClasses } from "@/components/layout/app-header-styles";

describe("app header styles", () => {
  it("uses a full-width shell at the top of the page", () => {
    expect(getHeaderShellClasses(false)).toContain("top-0");
    expect(getHeaderShellClasses(false)).toContain("w-full");
  });

  it("shrinks into a floating shell after scrolling", () => {
    const classes = getHeaderShellClasses(true);
    expect(classes).toContain("top-3");
    expect(classes).toContain("px-3");
    expect(getHeaderInnerClasses(true)).toContain("rounded-full");
  });

  it("hides inactive desktop labels when scrolled", () => {
    expect(getDesktopNavLinkClasses(false, false, true)).toContain("p-2");
    expect(getDesktopNavLinkClasses(false, true, true)).toContain("px-3");
  });
});
