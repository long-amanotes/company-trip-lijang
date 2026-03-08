# Auth0 -> Supabase Session Bridge (Implementation Note)

The `auth0-callback` edge function now completes the full bridge flow:

1. Exchange Auth0 authorization code for Auth0 tokens.
2. Resolve Auth0 user profile from `/userinfo`.
3. Ensure Supabase auth user exists via `auth.admin.generateLink({ type: "magiclink" })`.
4. Sync `profiles` + `user_roles`.
5. Mint a Supabase session via `auth.verifyOtp({ token_hash, type })`.
6. Return `{ session: { access_token, refresh_token, ... } }` to frontend callback page.

## Required function secrets

- `AUTH0_DOMAIN`
- `AUTH0_CLIENT_ID`
- `AUTH0_CLIENT_SECRET`
- `APP_BASE_URL` (used as redirect fallback during link generation)

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are also required by the function runtime.

## Auth0 application requirements

- Application Type: `Regular Web Application`
- Social connection: enable `google-oauth2` for this application
- Allowed Callback URLs:
  - `https://trip-lijang.vercel.app/auth/callback`
  - `http://127.0.0.1:3000/auth/callback`
  - `http://localhost:3000/auth/callback`
- Allowed Logout URLs:
  - `https://trip-lijang.vercel.app`
  - `http://127.0.0.1:3000`
  - `http://localhost:3000`
- Allowed Web Origins:
  - `https://trip-lijang.vercel.app`
  - `http://127.0.0.1:3000`
  - `http://localhost:3000`

## Supabase requirements

- Auth URL configuration:
  - Site URL: `https://trip-lijang.vercel.app` in production
  - Additional redirect URLs should include both local callback URLs and `https://trip-lijang.vercel.app/auth/callback`
  - Session settings:
    - `jwt_expiry = 3600`
    - `enable_refresh_token_rotation = true`
    - `refresh_token_reuse_interval = 10`
- Edge Function secrets must use the same Auth0 application as the frontend:
  - `AUTH0_CLIENT_ID` must match `VITE_AUTH0_CLIENT_ID`
  - `AUTH0_CLIENT_SECRET` should be rotated/copied again if Auth0 returns `Unauthorized`
- Google provider does not need to be enabled in Supabase for this bridge flow

## Deploy checklist

1. Set or rotate the function secrets:

```bash
supabase secrets set \
  AUTH0_DOMAIN=amanotes-sport.us.auth0.com \
  AUTH0_CLIENT_ID=your-auth0-client-id \
  AUTH0_CLIENT_SECRET=your-auth0-client-secret \
  APP_BASE_URL=https://trip-lijang.vercel.app \
  SUPABASE_URL=https://wtyrivbijzwiufijxuto.supabase.co \
  SUPABASE_ANON_KEY=your-anon-key \
  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

2. Redeploy the edge function:

```bash
supabase functions deploy auth0-callback --no-verify-jwt
```

3. Redeploy the frontend after updating Vercel env vars if `VITE_AUTH0_*` or `VITE_SUPABASE_*` values changed.

The function must be deployed with JWT verification disabled because the browser calls it before a Supabase session exists.
Returning users with a still-valid Supabase session should be redirected from `/` to `/dashboard` without hitting Auth0 again.
The current hosted Supabase project plan rejected server-side session timeboxing, so the app enforces the 7-day re-login window client-side.

## Error stages returned by the edge function

- `request-validation`: callback request is missing `code` or `redirect_uri`
- `auth0-client-id`: frontend `client_id` does not match the function secret
- `auth0-token-exchange`: Auth0 rejected the authorization-code exchange
- `auth0-userinfo`: Auth0 profile lookup failed or did not return an email
- `supabase-generate-link`: Supabase could not create the bridge magic link
- `supabase-update-user`: Supabase auth admin profile sync failed
- `profile-sync`: `profiles` upsert failed
- `role-sync`: `user_roles` upsert failed
- `supabase-verify-otp`: Supabase could not mint a session from the bridge token
- `unexpected`: unclassified runtime error

## Common failures

- `auth0-token-exchange` with `Unauthorized`
  - Confirm the Auth0 app is `Regular Web Application`
  - Rotate `Client Secret` in Auth0 and copy it again to `AUTH0_CLIENT_SECRET`
- `auth0-token-exchange` with `invalid_grant` or `redirect_uri`
  - Ensure the exact callback URL in the error details is listed in Auth0 Allowed Callback URLs
- `supabase-generate-link`
  - Ensure the `redirect_to` value in the error details is allowed by Supabase Auth URL configuration
- `auth0-userinfo`
  - Keep `openid profile email` scopes and verify the Google/Auth0 connection returns an email
