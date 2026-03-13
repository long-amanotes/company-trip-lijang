type BeforeSendEvent = {
  event: string;
  properties?: Record<string, unknown> | null;
};

type PostHogClient = {
  alias?: (distinctId: string, alias: string) => void;
  capture: (eventName: string, properties?: Record<string, unknown>) => void;
  identify: (distinctId: string, properties?: Record<string, unknown>) => void;
  init?: (apiKey: string, options: Record<string, unknown>) => void;
  opt_in_capturing: () => void;
  opt_out_capturing: () => void;
  reset: () => void;
};

const noopClient: PostHogClient = {
  capture: () => undefined,
  identify: () => undefined,
  opt_in_capturing: () => undefined,
  opt_out_capturing: () => undefined,
  reset: () => undefined,
};

const queuedOperations: Array<(client: PostHogClient) => void> = [];

let client: PostHogClient = noopClient;
let initialized = false;
let posthogPromise: Promise<PostHogClient> | null = null;

function flushQueuedOperations(nextClient: PostHogClient) {
  while (queuedOperations.length > 0) {
    const operation = queuedOperations.shift();
    operation?.(nextClient);
  }
}

async function loadPostHogClient() {
  if (!posthogPromise) {
    posthogPromise = import("posthog-js").then((module) => module.default as unknown as PostHogClient);
  }

  const nextClient = await posthogPromise;
  client = nextClient;
  return nextClient;
}

function queueOperation(operation: (client: PostHogClient) => void) {
  if (client !== noopClient) {
    operation(client);
    return;
  }

  queuedOperations.push(operation);
}

const clientProxy: PostHogClient = {
  alias(distinctId, alias) {
    queueOperation((nextClient) => nextClient.alias?.(distinctId, alias));
  },
  capture(eventName, properties) {
    queueOperation((nextClient) => nextClient.capture(eventName, properties));
  },
  identify(distinctId, properties) {
    queueOperation((nextClient) => nextClient.identify(distinctId, properties));
  },
  opt_in_capturing() {
    queueOperation((nextClient) => nextClient.opt_in_capturing());
  },
  opt_out_capturing() {
    queueOperation((nextClient) => nextClient.opt_out_capturing());
  },
  reset() {
    queueOperation((nextClient) => nextClient.reset());
  },
};

export function getPostHogClient() {
  return clientProxy;
}

export function initPostHog(options: {
  beforeSend?: (eventName: string, properties: Record<string, unknown>) => Record<string, unknown> | null;
  captureEnabled: boolean;
  consentGranted: boolean;
}) {
  if (initialized || typeof window === "undefined") {
    return clientProxy;
  }

  const apiKey = import.meta.env.VITE_POSTHOG_KEY;
  const apiHost = import.meta.env.VITE_POSTHOG_HOST || "https://us.i.posthog.com";
  const replayEnabled = import.meta.env.VITE_POSTHOG_REPLAY_ENABLED === "true";

  if (!options.captureEnabled || !apiKey) {
    return clientProxy;
  }

  initialized = true;

  void loadPostHogClient()
    .then((loadedClient) => {
      loadedClient.init?.(apiKey, {
        api_host: apiHost,
        autocapture: false,
        bootstrap: {
          distinctID: undefined,
        },
        capture_pageleave: false,
        capture_pageview: false,
        disable_session_recording: !options.consentGranted || !replayEnabled,
        loaded(innerClient: Pick<PostHogClient, "opt_in_capturing" | "opt_out_capturing">) {
          if (options.consentGranted) {
            innerClient.opt_in_capturing();
          } else {
            innerClient.opt_out_capturing();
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

      flushQueuedOperations(loadedClient);
    })
    .catch((error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn("[analytics] failed to load posthog", error);
      }
    });

  return clientProxy;
}
