# Analytics Rollout Plan

## Phase 1
- Ship PostHog client bootstrap through `AnalyticsProvider`.
- Instrument route tracking, auth, home, journey, info, public Q&A widget, profile, and admin analytics shell.
- Add admin analytics pages:
- Overview
- Feature Interest
- Path Explorer
- Funnels
- Content Interest
- Q&A Behavior
- Session Explorer
- Tracking Health
- Deploy `posthog-query` and `analytics-truth-event` edge functions.
- Deploy analytics config tables and default funnel/metric seeds.

## Phase 2
- Start emitting server-confirmed truth events through `analytics-truth-event`.
- Activate `reply_created`, `question_liked`, `poll_viewed`, and `poll_voted` once the live user surfaces exist.
- Add content-block documents and checklist analytics when those user-facing surfaces are real.
- Tighten funnel definitions with richer property filters if needed.

## Phase 3
- Enable replay selectively per environment and legal region.
- Expand tracking health with anomaly notifications outside the dashboard.
- Add replay coverage for selected high-friction flows only.

## Rollout gates
- Taxonomy, tracking schema, and typed helpers must stay in sync.
- Staging QA from `analytics/qa-checklist.md` must pass before production release.
- Replay cannot be enabled until masking and admin-only access are verified.
- No sensitive payloads may appear in PostHog live events.

## Migration notes
- `page_views` remains a compatibility mirror only.
- Direct journey event inserts were replaced by typed analytics service calls.
- `@vercel/analytics` may remain enabled for platform telemetry, but it is not authoritative for product analytics or admin dashboards.
