# Auth0 -> Supabase Session Bridge (Implementation Note)

Current scaffold already exchanges Auth0 authorization code and synchronizes profile/role records.

## Remaining work

`supabase/functions/auth0-callback/index.ts` currently returns `501` after token exchange because session minting strategy depends on the tenant-level identity settings.

## Recommended completion path

1. Configure Supabase External OAuth / OIDC to trust Auth0 issuer.
2. Use supported server-side method to convert Auth0 identity token to Supabase session.
3. Return `{ access_token, refresh_token }` in callback payload.
4. Keep current profile/role upsert as idempotent post-processing.

## Why this is separated

The bridge mechanics vary by Auth0 and Supabase tenant setup, while the project scaffold should remain environment-agnostic and safe to commit.
