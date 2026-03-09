import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400"
};

type Auth0TokenPayload = {
  access_token: string;
  id_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
};

type VerifyOtpType = "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email";
type DebugDetails = Record<string, string | number | boolean | null>;

function jsonResponse(payload: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}

function errorResponse(
  status: number,
  stage: string,
  error: string,
  options?: {
    hint?: string;
    details?: DebugDetails;
    cause?: unknown;
  }
) {
  const payload: Record<string, unknown> = { error, stage };

  if (options?.hint) {
    payload.hint = options.hint;
  }

  if (options?.details) {
    payload.details = options.details;
  }

  console.error("[auth0-callback]", {
    stage,
    error,
    hint: options?.hint,
    details: options?.details,
    cause: options?.cause instanceof Error ? options.cause.message : options?.cause
  });

  return jsonResponse(payload, status);
}

function parseJsonRecord(value: string) {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function getStringField(record: Record<string, unknown> | null, key: string) {
  const value = record?.[key];
  return typeof value === "string" ? value : null;
}

function buildAuth0TokenHint(payload: Record<string, unknown> | null, redirectUri: string) {
  const errorCode = getStringField(payload, "error")?.toLowerCase() ?? "";
  const description = getStringField(payload, "error_description")?.toLowerCase() ?? "";

  if (errorCode === "access_denied" || description.includes("unauthorized")) {
    return "Verify the Auth0 application is a Regular Web Application and rotate AUTH0_CLIENT_SECRET in Supabase function secrets.";
  }

  if (errorCode === "invalid_grant" || description.includes("redirect_uri")) {
    return `Verify "${redirectUri}" is listed exactly in Auth0 Allowed Callback URLs.`;
  }

  return "Check the Auth0 application credentials, app type, and Allowed Callback URLs.";
}

function isAlreadyRegisteredError(message: string) {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("already been registered") ||
    normalized.includes("already registered") ||
    normalized.includes("user already exists") ||
    normalized.includes("duplicate key")
  );
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { code, redirect_uri, client_id } = await req.json();

    if (!code || !redirect_uri) {
      return errorResponse(400, "request-validation", "Missing code or redirect_uri", {
        hint: "Auth0 must redirect back to /auth/callback with an authorization code.",
        details: {
          has_code: Boolean(code),
          has_redirect_uri: Boolean(redirect_uri)
        }
      });
    }

    const auth0Domain = Deno.env.get("AUTH0_DOMAIN") ?? "amanotes-sport.us.auth0.com";
    const auth0ClientId = Deno.env.get("AUTH0_CLIENT_ID");
    const auth0ClientSecret = Deno.env.get("AUTH0_CLIENT_SECRET");
    const appBaseUrl = Deno.env.get("APP_BASE_URL");

    if (!auth0ClientId || !auth0ClientSecret) {
      return errorResponse(
        500,
        "function-secrets",
        "AUTH0_CLIENT_ID/AUTH0_CLIENT_SECRET are required in function secrets",
        {
          hint: "Set the Auth0 application credentials in Supabase Edge Function secrets before deploying.",
          details: {
            has_auth0_client_id: Boolean(auth0ClientId),
            has_auth0_client_secret: Boolean(auth0ClientSecret)
          }
        }
      );
    }

    if (client_id && client_id !== auth0ClientId) {
      return errorResponse(
        400,
        "auth0-client-id",
        `Auth0 client_id mismatch. Frontend uses "${client_id}" but function secret AUTH0_CLIENT_ID is "${auth0ClientId}".`,
        {
          hint: "VITE_AUTH0_CLIENT_ID in the frontend must match AUTH0_CLIENT_ID in Supabase function secrets."
        }
      );
    }

    const tokenRes = await fetch(`https://${auth0Domain}/oauth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        client_id: auth0ClientId,
        client_secret: auth0ClientSecret,
        code,
        redirect_uri
      })
    });

    if (!tokenRes.ok) {
      const errorText = await tokenRes.text();
      const errorPayload = parseJsonRecord(errorText);

      return errorResponse(400, "auth0-token-exchange", `Auth0 token exchange failed: ${errorText}`, {
        hint: buildAuth0TokenHint(errorPayload, redirect_uri),
        details: {
          auth0_domain: auth0Domain,
          redirect_uri,
          app_base_url: appBaseUrl ?? null
        }
      });
    }

    const tokenPayload = (await tokenRes.json()) as Auth0TokenPayload;

    const userInfoRes = await fetch(`https://${auth0Domain}/userinfo`, {
      headers: {
        Authorization: `Bearer ${tokenPayload.access_token}`
      }
    });

    if (!userInfoRes.ok) {
      const userInfoError = await userInfoRes.text();
      return errorResponse(400, "auth0-userinfo", `Auth0 user profile lookup failed: ${userInfoError}`, {
        hint: "Ensure the Auth0 flow requests openid profile email scopes and the social connection returns a usable profile.",
        details: {
          auth0_domain: auth0Domain
        }
      });
    }

    const userInfo = await userInfoRes.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return errorResponse(
        500,
        "function-secrets",
        "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY are required",
        {
          hint: "Set the Supabase project URL, anon key, and service role key in function secrets.",
          details: {
            has_supabase_url: Boolean(supabaseUrl),
            has_service_role_key: Boolean(serviceRoleKey),
            has_supabase_anon_key: Boolean(anonKey)
          }
        }
      );
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const authClient = createClient(supabaseUrl, anonKey);

    const email = userInfo?.email;
    if (!email) {
      return errorResponse(400, "auth0-userinfo", "Auth0 user info does not contain email.", {
        hint: "Keep the openid profile email scopes and verify the Google/Auth0 connection returns an email address.",
        details: {
          auth0_sub: typeof userInfo?.sub === "string" ? userInfo.sub : null
        }
      });
    }

    const userMetadata = {
      full_name: userInfo?.name,
      avatar_url: userInfo?.picture,
      auth0_sub: userInfo?.sub
    };

    const { data: createdUserData, error: createUserError } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: userMetadata
    });

    if (createUserError && !isAlreadyRegisteredError(createUserError.message)) {
      return errorResponse(500, "supabase-create-user", createUserError.message, {
        hint: "Ensure the Supabase auth schema is healthy and the service role can create email users.",
        details: {
          email
        },
        cause: createUserError
      });
    }

    const redirectTo = appBaseUrl ?? redirect_uri;
    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: {
        redirectTo
      }
    });

    if (linkError) {
      return errorResponse(500, "supabase-generate-link", linkError.message, {
        hint: "Set Supabase Auth Site URL and Additional Redirect URLs so the redirect target is allowed.",
        details: {
          redirect_to: redirectTo
        },
        cause: linkError
      });
    }

    const tokenHash = linkData.properties?.hashed_token;
    const verificationType = linkData.properties?.verification_type as VerifyOtpType | undefined;
    if (!tokenHash || !verificationType) {
      return errorResponse(500, "supabase-generate-link", "Supabase magic link did not return token metadata.", {
        hint: "generateLink must return hashed_token and verification_type for verifyOtp to mint a session."
      });
    }

    const { data: verifyData, error: verifyError } = await authClient.auth.verifyOtp({
      token_hash: tokenHash,
      type: verificationType
    });

    if (verifyError || !verifyData.session) {
      return errorResponse(
        500,
        "supabase-verify-otp",
        verifyError?.message ?? "Could not mint Supabase session from Auth0 identity.",
        {
          hint: "Check SUPABASE_ANON_KEY, Auth URL configuration, and the generated token metadata.",
          details: {
            verification_type: verificationType,
            redirect_to: redirectTo,
            user_created_for_bridge: Boolean(createdUserData?.user?.id)
          },
          cause: verifyError
        }
      );
    }

    const userId = verifyData.user?.id ?? linkData.user?.id ?? createdUserData.user?.id;
    if (!userId) {
      return errorResponse(500, "supabase-verify-otp", "Unable to resolve Supabase user after OTP verification.", {
        hint: "The bridge expects generateLink/verifyOtp to resolve a concrete auth user.",
        details: {
          email
        }
      });
    }

    const { error: updateUserError } = await admin.auth.admin.updateUserById(userId, {
      email_confirm: true,
      user_metadata: userMetadata
    });
    if (updateUserError) {
      return errorResponse(500, "supabase-update-user", updateUserError.message, {
        hint: "Check Supabase auth admin permissions and the user metadata payload.",
        cause: updateUserError
      });
    }

    // New user: insert full profile. Existing user (same email/id): only sync name and avatar from Auth0.
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();
    if (existingProfile) {
      const { error: profileError } = await admin
        .from("profiles")
        .update({
          display_name: userInfo?.name ?? null,
          avatar_url: userInfo?.picture ?? null
        })
        .eq("id", userId);
      if (profileError) {
        return errorResponse(500, "profile-sync", profileError.message, {
          hint: "Verify the profiles table exists and the service role can update records.",
          cause: profileError
        });
      }
    } else {
      const { error: profileError } = await admin.from("profiles").insert({
        id: userId,
        auth0_id: userInfo?.sub ?? null,
        email,
        display_name: userInfo?.name ?? null,
        avatar_url: userInfo?.picture ?? null
      });
      if (profileError) {
        return errorResponse(500, "profile-sync", profileError.message, {
          hint: "Verify the profiles table exists, migrations are applied, and the service role can insert records.",
          cause: profileError
        });
      }
    }

    const emailLower = email.trim().toLowerCase();
    const { data: existingRole, error: existingRoleError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (existingRoleError) {
      return errorResponse(500, "role-sync", existingRoleError.message, {
        hint: "Verify the user_roles table exists and the service role can query records.",
        cause: existingRoleError
      });
    }

    const { data: pendingRow, error: pendingAdminError } = await admin
      .from("pending_admin_emails")
      .select("email")
      .eq("email", emailLower)
      .maybeSingle();

    if (pendingAdminError) {
      return errorResponse(500, "role-sync", pendingAdminError.message, {
        hint: "Verify the pending_admin_emails table exists and the service role can query records.",
        cause: pendingAdminError
      });
    }

    const isPendingAdmin = Boolean(pendingRow);

    // handle_new_user inserts a default "user" role on auth.users creation.
    // Promote pending admins here as well so first login does not get stuck as "user".
    if (!existingRole) {
      const role = isPendingAdmin ? "admin" : "user";
      const { error: roleError } = await admin.from("user_roles").insert({
        user_id: userId,
        role
      });
      if (roleError) {
        return errorResponse(500, "role-sync", roleError.message, {
          hint: "Verify the user_roles table exists, migrations are applied, and the service role can insert records.",
          cause: roleError
        });
      }
    } else if (isPendingAdmin && existingRole.role !== "admin") {
      const { error: roleError } = await admin
        .from("user_roles")
        .update({ role: "admin" })
        .eq("user_id", userId);

      if (roleError) {
        return errorResponse(500, "role-sync", roleError.message, {
          hint: "Verify the user_roles table exists, migrations are applied, and the service role can update records.",
          cause: roleError
        });
      }
    }

    if (isPendingAdmin && pendingRow?.email) {
      await admin.from("pending_admin_emails").delete().eq("email", pendingRow.email);
    }

    return jsonResponse(
      {
        session: {
          access_token: verifyData.session.access_token,
          refresh_token: verifyData.session.refresh_token,
          token_type: verifyData.session.token_type,
          expires_in: verifyData.session.expires_in,
          expires_at: verifyData.session.expires_at
        },
        user: verifyData.user
      },
      200
    );
  } catch (error) {
    return errorResponse(
      500,
      "unexpected",
      error instanceof Error ? error.message : "Unexpected auth0-callback error",
      {
        hint: "Check the function logs in Supabase for the full unexpected error context.",
        cause: error
      }
    );
  }
});
