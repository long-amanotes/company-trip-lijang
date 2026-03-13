import "@/i18n";

import { render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dismissMock = vi.fn();
const infoMock = vi.fn();
const updateServiceWorkerMock = vi.fn().mockResolvedValue(undefined);
const registerAppServiceWorkerMock = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    dismiss: dismissMock,
    info: infoMock,
  },
}));

vi.mock("@/lib/pwa-registration", () => ({
  registerAppServiceWorker: (options: {
    onNeedRefresh?: () => void;
    onRegisterError?: (error: unknown) => void;
  }) => {
    registerAppServiceWorkerMock(options);
    return updateServiceWorkerMock;
  },
}));

describe("BuildVersionMonitor", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv("VITE_APP_VERSION", "0.0.1-26031301");
    vi.stubEnv("VITE_APP_BASE_VERSION", "0.0.1");
    vi.stubEnv("VITE_APP_DATE_CODE", "260313");
    vi.stubEnv("VITE_APP_SEQUENCE", "1");
    vi.stubEnv("VITE_APP_CHANNEL", "production");
    vi.stubEnv("VITE_APP_BUILT_AT", "2026-03-13T09:15:00+07:00");
    vi.stubEnv("VITE_APP_DEPLOYMENT_ID", "dpl_current");
    vi.stubEnv("VITE_APP_COMMIT_SHA", "abcdef1");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("does not prompt when the fetched version matches the current build", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        version: "0.0.1-26031301",
        baseVersion: "0.0.1",
        dateCode: "260313",
        sequence: 1,
        channel: "production",
        builtAt: "2026-03-13T09:15:00+07:00",
        deploymentId: "dpl_current",
        commitSha: "abcdef1",
      }),
    }));

    const { BuildVersionMonitor } = await import("@/components/common/build-version-monitor");
    render(<BuildVersionMonitor />);

    await waitFor(() => {
      expect(registerAppServiceWorkerMock).toHaveBeenCalledTimes(1);
    });
    expect(infoMock).not.toHaveBeenCalled();
  });

  it("prompts exactly once when a newer version is detected", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        version: "0.0.1-26031302",
        baseVersion: "0.0.1",
        dateCode: "260313",
        sequence: 2,
        channel: "production",
        builtAt: "2026-03-13T09:20:00+07:00",
        deploymentId: "dpl_next",
        commitSha: "1234567",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const { BuildVersionMonitor } = await import("@/components/common/build-version-monitor");
    render(<BuildVersionMonitor />);

    await waitFor(() => {
      expect(infoMock).toHaveBeenCalledTimes(1);
    });

    window.dispatchEvent(new Event("focus"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    expect(infoMock).toHaveBeenCalledTimes(1);
  });

  it("fails silently when version metadata fetch errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    const { BuildVersionMonitor } = await import("@/components/common/build-version-monitor");
    render(<BuildVersionMonitor />);

    await waitFor(() => {
      expect(registerAppServiceWorkerMock).toHaveBeenCalledTimes(1);
    });
    expect(infoMock).not.toHaveBeenCalled();
  });
});
