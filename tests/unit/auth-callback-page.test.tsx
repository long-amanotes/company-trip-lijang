import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import "@/i18n";
import i18n from "@/i18n";
import { AuthCallbackPage } from "@/pages/auth-callback";
import { supabaseClient } from "@/utility/supabase-client";

const navigateMock = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual<typeof import("react-router")>("react-router");

  return {
    ...actual,
    useNavigate: () => navigateMock
  };
});

async function renderPage() {
  await act(async () => {
    render(<AuthCallbackPage />);
    await Promise.resolve();
  });
}

describe("AuthCallbackPage", () => {
  beforeAll(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    });
  });

  beforeEach(async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-anon-key-placeholder");
    vi.stubEnv("VITE_AUTH0_CLIENT_ID", "client-id");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    window.history.replaceState({}, "", "/auth/callback?code=test-code");
    sessionStorage.clear();
    localStorage.clear();
    navigateMock.mockReset();
    await i18n.changeLanguage("en");
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    window.history.replaceState({}, "", "/");
    sessionStorage.clear();
    localStorage.clear();
  });

  it("renders the journey-first loading screen while the callback exchange is pending", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise(() => {}));

    await renderPage();

    expect(screen.getByText("Preparing your journey")).toBeInTheDocument();
    expect(screen.getByText("Signing you in")).toBeInTheDocument();
    expect(screen.getByText("This may take a few seconds")).toBeInTheDocument();
    expect(screen.queryByText("Auth0 Callback")).not.toBeInTheDocument();
  });

  it("shows the success state and redirects to the dashboard after session setup", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        session: {
          access_token: "access-token",
          refresh_token: "refresh-token"
        }
      })
    } as Response);
    vi.spyOn(supabaseClient.auth, "setSession").mockResolvedValue({
      data: { session: null, user: null },
      error: null
    });

    await renderPage();

    expect(await screen.findByText("Signed in. Opening your dashboard...")).toBeInTheDocument();

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/dashboard", { replace: true });
    }, {
      timeout: 1500
    });
  });

  it("shows a friendly error first and keeps technical details secondary", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: "Callback request is missing the redirect URI.",
        stage: "request-validation",
        hint: "Ensure the callback URL matches Auth0 exactly.",
        details: {
          redirect_uri: "http://localhost:3000/auth/callback"
        }
      })
    } as Response);

    await renderPage();

    expect(await screen.findByText("We couldn't complete sign-in")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back to home" })).toBeInTheDocument();

    const detailsSummary = screen.getByText("Technical details");
    fireEvent.click(detailsSummary);

    await waitFor(() => {
      expect(screen.getByText(/Callback request is missing the redirect URI./i)).toBeVisible();
    });
    expect(screen.getByText("request-validation")).toBeVisible();
    expect(screen.getByText("redirect_uri:")).toBeVisible();
  });
});
