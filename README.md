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
