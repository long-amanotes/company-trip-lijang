import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const AUTH0_DOMAIN = "amanotes-sport.us.auth0.com";
const AUTH0_CLIENT_ID = "ByZuAspJZpFraiNoiIzg0433DBEDrgbz";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { code, redirect_uri } = await req.json();
    if (!code || !redirect_uri) {
      return new Response(JSON.stringify({ error: "Missing code or redirect_uri" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const AUTH0_CLIENT_SECRET = Deno.env.get("AUTH0_CLIENT_SECRET");
    if (!AUTH0_CLIENT_SECRET) {
      throw new Error("AUTH0_CLIENT_SECRET not configured");
    }

    // Exchange code for tokens with Auth0
    const tokenRes = await fetch(`https://${AUTH0_DOMAIN}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        client_id: AUTH0_CLIENT_ID,
        client_secret: AUTH0_CLIENT_SECRET,
        code,
        redirect_uri,
      }),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      console.error("Auth0 token exchange failed:", err);
      return new Response(JSON.stringify({ error: "Auth0 token exchange failed" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tokens = await tokenRes.json();

    // Get user info from Auth0
    const userInfoRes = await fetch(`https://${AUTH0_DOMAIN}/userinfo`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userInfoRes.ok) {
      throw new Error("Failed to fetch user info from Auth0");
    }

    const userInfo = await userInfoRes.json();
    const email = userInfo.email;
    const displayName = userInfo.name || userInfo.nickname || email.split("@")[0];
    const avatarUrl = userInfo.picture || null;

    if (!email) {
      return new Response(JSON.stringify({ error: "No email returned from Auth0" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create Supabase admin client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Check if user exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find((u) => u.email === email);

    let userId: string;

    if (existingUser) {
      userId = existingUser.id;
      // Update user metadata
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        user_metadata: { full_name: displayName, avatar_url: avatarUrl, auth0_sub: userInfo.sub },
      });
    } else {
      // Create new user with a random password (login is via Auth0 only)
      const randomPassword = crypto.randomUUID() + crypto.randomUUID();
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: randomPassword,
        email_confirm: true,
        user_metadata: { full_name: displayName, avatar_url: avatarUrl, auth0_sub: userInfo.sub },
      });

      if (createError || !newUser.user) {
        console.error("Failed to create user:", createError);
        throw new Error("Failed to create Supabase user");
      }
      userId = newUser.user.id;
    }

    // Generate a magic link to sign in the user
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email,
    });

    if (linkError || !linkData) {
      console.error("Failed to generate magic link:", linkError);
      throw new Error("Failed to generate sign-in link");
    }

    // Extract token hash from the generated link properties
    const tokenHash = linkData.properties?.hashed_token;
    if (!tokenHash) {
      throw new Error("No token hash in magic link response");
    }

    return new Response(
      JSON.stringify({
        token_hash: tokenHash,
        email,
        display_name: displayName,
        avatar_url: avatarUrl,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Auth0 callback error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
