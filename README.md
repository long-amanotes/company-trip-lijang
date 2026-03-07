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
```

## Project Layout

- `src/` client app modules and shared UI
- `supabase/migrations/` database schema and policies
- `supabase/functions/` edge functions (`auth0-callback`, `location-images`)
- `docs/` architecture and implementation notes
- `.serena/memories/` Serena-style planning docs for tighter implementation contracts
