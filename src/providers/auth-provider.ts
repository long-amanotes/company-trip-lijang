import type { AuthProvider } from "@refinedev/core";
import { supabaseClient } from "@/utility/supabase-client";
import {
  clearSessionStartedAt,
  hasSessionExceededMaxAge,
  seedSessionStartedAt
} from "@/utility/auth-session-policy";
import { loadAnalyticsService } from "@/analytics/load-analytics-service";
import type { AppIdentity, AppRole } from "@/types/app";

const DEBUG_ROLE_KEY = "lijiang-debug-role";

export function getDebugRole(): AppRole | null {
  if (!import.meta.env.DEV) return null;
  const r = sessionStorage.getItem(DEBUG_ROLE_KEY);
  return r === "admin" || r === "user" ? r : null;
}

export function setDebugRole(role: AppRole): void {
  if (import.meta.env.DEV) sessionStorage.setItem(DEBUG_ROLE_KEY, role);
}

export function clearDebugRole(): void {
  if (import.meta.env.DEV) sessionStorage.removeItem(DEBUG_ROLE_KEY);
}

const auth0Domain = import.meta.env.VITE_AUTH0_DOMAIN || "amanotes-sport.us.auth0.com";
const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID || "";
const auth0Audience = import.meta.env.VITE_AUTH0_AUDIENCE || "";

type ProfileRecord = {
  email?: string;
  display_name?: string | null;
  avatar_url?: string | null;
};

type RoleRecord = {
  role?: AppRole;
};

function getMetadataString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function resolveIdentityDisplayName(profileDisplayName: string | null | undefined, userMetadata: Record<string, unknown>) {
  return profileDisplayName ?? getMetadataString(userMetadata["full_name"]) ?? getMetadataString(userMetadata["name"]) ?? null;
}

function resolveIdentityAvatarUrl(
  profileAvatarUrl: string | null | undefined,
  userMetadata: Record<string, unknown>,
  identities: Array<{ identity_data?: Record<string, unknown> | null }>
) {
  if (profileAvatarUrl) {
    return profileAvatarUrl;
  }

  const metadataAvatarUrl = getMetadataString(userMetadata["avatar_url"]) ?? getMetadataString(userMetadata["picture"]);
  if (metadataAvatarUrl) {
    return metadataAvatarUrl;
  }

  for (const identity of identities) {
    const identityData = identity.identity_data ?? {};
    const identityAvatarUrl =
      getMetadataString(identityData["avatar_url"]) ??
      getMetadataString(identityData["picture"]) ??
      getMetadataString(identityData["picture_url"]);

    if (identityAvatarUrl) {
      return identityAvatarUrl;
    }
  }

  return null;
}

function buildAuth0AuthorizeUrl() {
  const redirectUri = `${window.location.origin}/auth/callback`;
  const params = new URLSearchParams({
    response_type: "code",
    client_id: auth0ClientId,
    redirect_uri: redirectUri,
    scope: "openid profile email",
    connection: "google-oauth2"
  });

  if (auth0Audience) {
    params.set("audience", auth0Audience);
  }

  return `https://${auth0Domain}/authorize?${params.toString()}`;
}

const authProvider: AuthProvider = {
  login: async () => {
    if (!auth0ClientId) {
      return {
        success: false,
        error: {
          name: "Auth0 client id missing",
          message: "Set VITE_AUTH0_CLIENT_ID before login"
        }
      };
    }

    void loadAnalyticsService().then((analyticsService) => {
      void analyticsService.captureAnalyticsEvent("login_started", {}, {
        allowWhenDenied: true,
        dedupeKey: "auth:login_started"
      });
    });
    window.location.assign(buildAuth0AuthorizeUrl());

    return {
      success: true
    };
  },

  logout: async () => {
    void loadAnalyticsService().then((analyticsService) => {
      void analyticsService.captureAnalyticsEvent(
        "logout_clicked",
        { click_target: "header_logout" },
        { allowWhenDenied: true }
      );
    });
    clearDebugRole();
    await supabaseClient.auth.signOut();
    clearSessionStartedAt();
    void loadAnalyticsService().then((analyticsService) => {
      analyticsService.resetAnalyticsIdentity();
    });

    const returnTo = encodeURIComponent(window.location.origin);
    const clientId = encodeURIComponent(auth0ClientId);
    window.location.assign(
      `https://${auth0Domain}/v2/logout?client_id=${clientId}&returnTo=${returnTo}`
    );

    return {
      success: true,
      redirectTo: "/"
    };
  },

  check: async () => {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
      clearDebugRole();
      clearSessionStartedAt();
      return {
        authenticated: false,
        redirectTo: "/"
      };
    }

    const sessionStartedAt = seedSessionStartedAt(data.session.user.last_sign_in_at);
    if (hasSessionExceededMaxAge(sessionStartedAt)) {
      await supabaseClient.auth.signOut();
      clearSessionStartedAt();
      return {
        authenticated: false,
        redirectTo: "/"
      };
    }

    return {
      authenticated: true
    };
  },

  getPermissions: async () => {
    const { data: sessionData } = await supabaseClient.auth.getSession();
    const userId = sessionData.session?.user.id;

    if (!userId) {
      return null;
    }

    const { data } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    return ((data as RoleRecord | null)?.role ?? "user") as AppRole;
  },

  getIdentity: async () => {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
      return null;
    }

    const { data: profileData } = await supabaseClient
      .from("profiles")
      .select("display_name, avatar_url, email")
      .eq("id", data.user.id)
      .maybeSingle();

    const { data: roleData } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    const profile = profileData as ProfileRecord | null;
    const role = (roleData as RoleRecord | null)?.role ?? "user";
    const userMetadata = (data.user.user_metadata ?? {}) as Record<string, unknown>;
    const identities = (data.user.identities ?? []) as Array<{ identity_data?: Record<string, unknown> | null }>;

    const identity: AppIdentity = {
      id: data.user.id,
      email: profile?.email ?? data.user.email ?? "",
      displayName: resolveIdentityDisplayName(profile?.display_name, userMetadata),
      avatarUrl: resolveIdentityAvatarUrl(profile?.avatar_url, userMetadata, identities),
      role
    };

    return identity;
  },

  onError: async (error) => {
    if (error?.status === 401 || error?.statusCode === 401) {
      return {
        logout: true
      };
    }

    return { error };
  }
};

export default authProvider;
