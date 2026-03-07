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
