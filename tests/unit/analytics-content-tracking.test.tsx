import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAnalyticsScrollBuckets } from "@/analytics/analytics-content-tracking";

const { trackScrollDepthReached } = vi.hoisted(() => ({
  trackScrollDepthReached: vi.fn(),
}));

vi.mock("@/analytics/analytics-service", () => ({
  trackPageSectionViewed: vi.fn(),
  trackScrollDepthReached,
}));

function ScrollTrackingHarness() {
  useAnalyticsScrollBuckets({
    contentId: "post-123",
    contentKind: "post",
  });

  return <div>tracking</div>;
}

describe("analytics content tracking", () => {
  beforeEach(() => {
    trackScrollDepthReached.mockReset();
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 500,
      writable: true,
    });
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 0,
      writable: true,
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 1500,
      writable: true,
    });
    Object.defineProperty(document.body, "scrollHeight", {
      configurable: true,
      value: 1500,
      writable: true,
    });
  });

  afterEach(() => {
    trackScrollDepthReached.mockReset();
  });

  it("emits each scroll milestone once", () => {
    render(<ScrollTrackingHarness />);

    act(() => {
      Object.defineProperty(window, "scrollY", { configurable: true, value: 250, writable: true });
      window.dispatchEvent(new Event("scroll"));
    });

    act(() => {
      Object.defineProperty(window, "scrollY", { configurable: true, value: 500, writable: true });
      window.dispatchEvent(new Event("scroll"));
    });

    act(() => {
      Object.defineProperty(window, "scrollY", { configurable: true, value: 1000, writable: true });
      window.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("scroll"));
    });

    expect(trackScrollDepthReached).toHaveBeenCalledTimes(4);
    expect(trackScrollDepthReached).toHaveBeenNthCalledWith(1, {
      contentId: "post-123",
      contentKind: "post",
      scrollBucket: 25,
    });
    expect(trackScrollDepthReached).toHaveBeenNthCalledWith(4, {
      contentId: "post-123",
      contentKind: "post",
      scrollBucket: 100,
    });
  });
});
