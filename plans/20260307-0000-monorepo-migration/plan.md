# Monorepo Migration Plan — Amanotes Lijiang 2026

**Date:** 2026-03-07 | **Priority:** P0 | **Status:** In Progress

## Overview
Restructure single-page React SPA → npm workspaces monorepo with two fully isolated Vite apps
and one shared package.

## Structure
```
/
├── apps/client          # Employee-facing (auth, dashboard, flights, schedule, qna, info)
├── apps/admin           # Organizer-facing (tracker, flights-crud, schedule-crud, content-crud)
└── packages/shared      # @amanotes/shared — supabase client, types, ui primitives, utils
```

## Phases

| # | Phase | Status |
|---|-------|--------|
| 1 | Root workspace + Turborepo setup | [ ] |
| 2 | packages/shared scaffold | [ ] |
| 3 | TypeScript base config + path aliases | [ ] |
| 4 | ESLint hard split enforcement | [ ] |
| 5 | Supabase schema expansion (3 new tables) | [ ] |
| 6 | Glean data ingestion | [ ] |
| 7 | apps/client implementation | [ ] |
| 8 | apps/admin implementation | [ ] |
| 9 | Build validation | [ ] |

## Key Decisions
- Package manager: npm workspaces (already on npm)
- Build orchestration: Turborepo
- Shared package name: `@amanotes/shared`
- shadcn/ui components live in packages/shared/src/ui — both apps scan that path in Tailwind
- Auth: Supabase OAuth via Auth0 (existing pattern preserved)
- Supabase env vars: each app carries its own .env (same values, same project)
