import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

type Auth0TokenPayload = {
  access_token: string;
  id_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
};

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
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: "SUPABASE_URL or SERVICE_ROLE key missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    const email = userInfo?.email;
    if (email) {
      const { data: existingProfile } = await admin
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      let userId = existingProfile?.id as string | undefined;

      if (!userId) {
        const { data: created, error: createError } = await admin.auth.admin.createUser({
          email,
          email_confirm: true,
          user_metadata: {
            full_name: userInfo?.name,
            avatar_url: userInfo?.picture,
            auth0_sub: userInfo?.sub
          }
        });

        if (createError) {
          return new Response(JSON.stringify({ error: createError.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" }
          });
        }

        userId = created.user.id;
      }

      if (userId) {
        await admin.from("profiles").upsert(
          {
            id: userId,
            auth0_id: userInfo?.sub ?? null,
            email,
            display_name: userInfo?.name ?? null,
            avatar_url: userInfo?.picture ?? null
          },
          { onConflict: "id" }
        );

        await admin.from("user_roles").upsert(
          {
            user_id: userId,
            role: "user"
          },
          { onConflict: "user_id" }
        );
      }
    }

    return new Response(
      JSON.stringify({
        error:
          "Auth0 code exchange completed, but Supabase session minting must be finalized for your Auth0 tenant. See docs/implementation/auth0-session-bridge.md.",
        auth0_tokens: {
          access_token: tokenPayload.access_token,
          id_token: tokenPayload.id_token,
          expires_in: tokenPayload.expires_in
        }
      }),
      {
        status: 501,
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
