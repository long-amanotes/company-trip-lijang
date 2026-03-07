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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { code, redirect_uri } = await req.json();

    if (!code || !redirect_uri) {
      return new Response(JSON.stringify({ error: "Missing code or redirect_uri" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const auth0Domain = Deno.env.get("AUTH0_DOMAIN") ?? "amanotes-sport.us.auth0.com";
    const auth0ClientId = Deno.env.get("AUTH0_CLIENT_ID");
    const auth0ClientSecret = Deno.env.get("AUTH0_CLIENT_SECRET");

    if (!auth0ClientId || !auth0ClientSecret) {
      return new Response(
        JSON.stringify({
          error: "AUTH0_CLIENT_ID/AUTH0_CLIENT_SECRET are required in function secrets"
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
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
      const err = await tokenRes.text();
      return new Response(JSON.stringify({ error: `Auth0 token exchange failed: ${err}` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const tokenPayload = (await tokenRes.json()) as Auth0TokenPayload;

    const userInfoRes = await fetch(`https://${auth0Domain}/userinfo`, {
      headers: {
        Authorization: `Bearer ${tokenPayload.access_token}`
      }
    });

    const userInfo = userInfoRes.ok ? await userInfoRes.json() : null;

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return new Response(
        JSON.stringify({ error: "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY are required" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const authClient = createClient(supabaseUrl, anonKey);

    const email = userInfo?.email;
    if (!email) {
      return new Response(JSON.stringify({ error: "Auth0 user info does not contain email." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: {
        redirectTo: Deno.env.get("APP_BASE_URL") ?? redirect_uri
      }
    });

    if (linkError) {
      return new Response(JSON.stringify({ error: linkError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const userId = linkData.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unable to resolve Supabase user from Auth0 profile." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const { error: updateUserError } = await admin.auth.admin.updateUserById(userId, {
      email_confirm: true,
      user_metadata: {
        full_name: userInfo?.name,
        avatar_url: userInfo?.picture,
        auth0_sub: userInfo?.sub
      }
    });
    if (updateUserError) {
      return new Response(JSON.stringify({ error: updateUserError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        auth0_id: userInfo?.sub ?? null,
        email,
        display_name: userInfo?.name ?? null,
        avatar_url: userInfo?.picture ?? null
      },
      { onConflict: "id" }
    );
    if (profileError) {
      return new Response(JSON.stringify({ error: profileError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const { error: roleError } = await admin.from("user_roles").upsert(
      {
        user_id: userId,
        role: "user"
      },
      { onConflict: "user_id" }
    );
    if (roleError) {
      return new Response(JSON.stringify({ error: roleError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const tokenHash = linkData.properties?.hashed_token;
    const verificationType = linkData.properties?.verification_type as VerifyOtpType | undefined;
    if (!tokenHash || !verificationType) {
      return new Response(JSON.stringify({ error: "Supabase magic link did not return token metadata." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const { data: verifyData, error: verifyError } = await authClient.auth.verifyOtp({
      token_hash: tokenHash,
      type: verificationType
    });

    if (verifyError || !verifyData.session) {
      return new Response(
        JSON.stringify({
          error: verifyError?.message ?? "Could not mint Supabase session from Auth0 identity."
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    return new Response(
      JSON.stringify({
        session: {
          access_token: verifyData.session.access_token,
          refresh_token: verifyData.session.refresh_token,
          token_type: verifyData.session.token_type,
          expires_in: verifyData.session.expires_in,
          expires_at: verifyData.session.expires_at
        },
        user: verifyData.user
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unexpected auth0-callback error"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
