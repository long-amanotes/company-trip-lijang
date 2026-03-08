import posthog from "posthog-js";

let initialized = false;

type PostHogLoadedClient = {
  opt_in_capturing: () => void;
  opt_out_capturing: () => void;
};

type BeforeSendEvent = {
  event: string;
  properties?: Record<string, unknown> | null;
};

export function getPostHogClient() {
  return posthog;
}

export function initPostHog(options: {
  beforeSend?: (eventName: string, properties: Record<string, unknown>) => Record<string, unknown> | null;
  captureEnabled: boolean;
  consentGranted: boolean;
}) {
  if (initialized || typeof window === "undefined") {
    return posthog;
  }

  const apiKey = import.meta.env.VITE_POSTHOG_KEY;
  const apiHost = import.meta.env.VITE_POSTHOG_HOST || "https://us.i.posthog.com";
  const replayEnabled = import.meta.env.VITE_POSTHOG_REPLAY_ENABLED === "true";

  if (!options.captureEnabled || !apiKey) {
    return posthog;
  }

  posthog.init(apiKey, {
    api_host: apiHost,
    autocapture: false,
    bootstrap: {
      distinctID: undefined,
    },
    capture_pageleave: false,
    capture_pageview: false,
    disable_session_recording: !options.consentGranted || !replayEnabled,
    loaded(client: PostHogLoadedClient) {
      if (options.consentGranted) {
        client.opt_in_capturing();
      } else {
        client.opt_out_capturing();
      }
    },
    persistence: "localStorage+cookie",
    property_denylist: ["email", "phone", "passport_number", "government_id", "document_content", "admin_notes"],
    session_recording: {
      blockSelector: "[data-ph-no-capture], .ph-no-capture",
      maskAllInputs: true,
      maskTextSelector: "[data-ph-mask], .ph-mask",
    },
    before_send(event: BeforeSendEvent) {
      const nextProperties = options.beforeSend?.(event.event, (event.properties ?? {}) as Record<string, unknown>);
      if (!nextProperties) {
        return null;
      }

      return {
        ...event,
        properties: nextProperties,
      };
    },
  } as never);

  initialized = true;
  return posthog;
}
