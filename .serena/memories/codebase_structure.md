# Codebase Structure — Lijiang Trip 2026

## Root
- `src/` main frontend source
- `supabase/migrations/` SQL migrations
- `supabase/functions/` Deno edge functions
- `docs/` architecture and implementation notes
- `.serena/memories/` local planning memory snapshots

## Frontend
- `src/pages/` route-level pages
- `src/pages/admin/` admin route pages
- `src/components/ui/` shadcn-style UI primitives
- `src/components/layout/` shared layout shells
- `src/providers/` auth/access-control providers
- `src/utility/` Supabase client and integrations
