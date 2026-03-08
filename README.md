# Amanotes Lijiang Trip 2026 Companion App

Single React + Vite + TypeScript app using refine.dev + Supabase, designed for deployment on Vercel.

## Stack

- Frontend: React 19, Vite, TypeScript, refine.dev
- UI: TailwindCSS v4 + shadcn-style primitives + Framer Motion
- Backend: Supabase (Postgres, Auth, Storage, Realtime, Edge Functions)
- Auth: Auth0 (Google OAuth) via edge function callback
- Deploy: Vercel (SPA rewrites + security headers)

## Quick Start

```bash
pnpm install
cp .env.example .env
pnpm dev
```

## Auth0 + Supabase Setup

This app uses an Auth0-to-Supabase bridge instead of Supabase native Google OAuth.

Required frontend env in `.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_AUTH0_DOMAIN`
- `VITE_AUTH0_CLIENT_ID`

Required Edge Function secrets:

- `AUTH0_DOMAIN`
- `AUTH0_CLIENT_ID`
- `AUTH0_CLIENT_SECRET`
- `APP_BASE_URL`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Auth0 must be configured as a `Regular Web Application` with these URLs:

- Callback: `https://trip-lijang.vercel.app/auth/callback`, `http://127.0.0.1:3000/auth/callback`, `http://localhost:3000/auth/callback`
- Logout: `https://trip-lijang.vercel.app`, `http://127.0.0.1:3000`, `http://localhost:3000`
- Web Origins: `https://trip-lijang.vercel.app`, `http://127.0.0.1:3000`, `http://localhost:3000`

Supabase Auth should use:

- Site URL: `https://trip-lijang.vercel.app` in production
- Additional Redirect URLs: include the three callback URLs above
- Token policy: `jwt_expiry = 3600`, refresh token rotation enabled
- App session policy: the frontend keeps users signed in and auto-redirects them to `/dashboard`, but forces re-login after 7 days

Deploy the bridge after updating secrets:

```bash
supabase functions deploy auth0-callback --no-verify-jwt
```

If login fails, inspect the JSON body from `POST /functions/v1/auth0-callback`. The function now returns `stage`, `hint`, and `details` fields to pinpoint Auth0 credential mismatches, callback URL problems, or Supabase redirect configuration errors.

Returning users with a valid session are redirected from `/` to `/dashboard` automatically.
Supabase rejected server-side session timeboxing for the current project plan, so the 7-day limit is enforced in the app layer.

## Scripts

```bash
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm type-check
pnpm test
pnpm supabase:start
pnpm db:push
pnpm import:slido-qa
```

## Import Slido Q&A

1. Run latest DB migrations (includes external mapping tables):

```bash
pnpm db:push
```

2. Set required env vars in `.env`:

- `SUPABASE_URL` (or reuse `VITE_SUPABASE_URL`)
- `SUPABASE_SERVICE_ROLE_KEY`
- `SLIDO_ACCESS_TOKEN` (Bearer token from Slido participant session)
- `SLIDO_EVENT_HASH` or `SLIDO_EVENT_UUID`

3. Run import:

```bash
pnpm import:slido-qa
```

Notes:

- Script upserts questions idempotently via `external_qa_question_map`.
- Replies are always staged in `external_qa_reply_map`.
- To also insert replies into `qa_replies`, set `SLIDO_IMPORT_REPLY_AUTHOR_ID` to a valid `profiles.id`.

## Project Layout

- `src/` client app modules and shared UI
- `supabase/migrations/` database schema and policies
- `supabase/functions/` edge functions (`auth0-callback`, `location-images`)
- `docs/` architecture and implementation notes
- `.serena/memories/` Serena-style planning docs for tighter implementation contracts
