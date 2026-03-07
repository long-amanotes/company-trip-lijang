# System Blueprint - Amanotes Lijiang Trip 2026

## App Topology

- Single React app (Vite + refine) with route groups:
  - Public: `/`
  - Employee authenticated: `/dashboard`, `/hub`, `/flights`, `/schedule`, `/info`, `/qna`
  - Admin authenticated: `/admin/*`
- Deployment target: one Vercel project with SPA rewrite to `index.html`.

## Major Subsystems

- Auth: Auth0 (Google) -> edge function `auth0-callback` -> Supabase user/profile/role sync.
- Data layer: refine + `@refinedev/supabase` data provider.
- Realtime: `qa_questions`, `qa_replies`, `qa_likes`, `qa_poll_votes` through `postgres_changes`.
- Storage buckets:
  - `schedule-images` (public)
  - `social-media` (private, per-user path policy)
- Edge functions:
  - `auth0-callback`
  - `location-images`

## UX System

- Glassmorphism cards and floating panels.
- Typography:
  - Body/UI: Lato
  - Headings: EB Garamond
- Motion via Framer Motion for hero and section transitions.
- Mapping via Leaflet + react-leaflet v4.2.1.

## Security Baseline

- RLS enabled on all business tables.
- Admin authority via `user_roles` + `is_admin()` SECURITY DEFINER function.
- Vercel security headers + CSP in `vercel.json`.
