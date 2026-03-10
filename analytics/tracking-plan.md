# Lijiang Trip Analytics Tracking Plan

## Scope
- Canonical source of truth for product analytics is PostHog.
- Admin analytics pages read curated aggregates through the `posthog-query` Supabase Edge Function.
- Raw analytics events are not mirrored into Supabase in v1.
- Only live user/admin surfaces are instrumented in phase 1. Planned events remain defined but rollout-gated.

## Governance
- Event names must stay snake_case.
- Event names must keep one meaning only.
- Raw UI copy must never be used as an event name.
- Sensitive payloads are denied by default in the analytics service and in edge truth-event sanitization.
- Schema version is `1` for the current rollout.
- Canonical registry: [event-taxonomy.json](/Users/long.lnt/Desktop/Projects/lijiang-trip/analytics/event-taxonomy.json)

## Live Phase 1 surfaces
- Global/Auth: route views, session lifecycle, auth start/success, logout, curated UI clicks, client errors, consent.
- Home: dashboard module view and announcement teaser/archive opens.
- Journey: schedule-leaning default view, flight-focused interactions, activity detail opens, map interactions, image opens, hotline CTA, seat-map CTA.
- Info: page view, accordion expansion, curated external links.
- Q&A: public widget view and question creation.
- Profile: profile view, assignment sections, passport status view, hotline CTA.
- Admin analytics: overview, filters, insight cards, path nodes, funnels, replays, tracking health.

## Planned Phase 2 and 3
- `screen_view`, `search_used`, `seat_selected`, `document_opened`, `checklist_interacted`, `question_liked`, `reply_created`, `poll_viewed`, `poll_voted`, `day_switched`, `schedule_map_viewed`, `hotline_clicked_from_info`.
- Server-confirmed truth events will move from contract-only to active emitters for Q&A, polls, journey publish, and admin publish/update flows.
- Replay deep links stay admin-only and remain optional per environment and consent mode.

## Event ownership
- Product owner: Product Analytics / Growth.
- Module owners:
- Core/Auth: platform team.
- Journey: logistics/product.
- Info: content/editorial.
- Q&A: community.
- Profile: traveler ops.
- Admin Analytics: internal operations.

## Implementation notes
- Base properties are appended by `analytics-service.ts`, not by UI components.
- UI code must only call typed helpers from `src/analytics/analytics-service.ts`.
- Route tracking is centralized in `AnalyticsRouteTracker.tsx`.
- Deep content movement is tracked through curated `scroll_depth_reached` and `page_section_viewed` events, not cursor-level playback.
- Admin analytics pages must not call PostHog directly from the browser.

## Change process
1. Update [event-taxonomy.json](/Users/long.lnt/Desktop/Projects/lijiang-trip/analytics/event-taxonomy.json).
2. Update [property-dictionary.md](/Users/long.lnt/Desktop/Projects/lijiang-trip/analytics/property-dictionary.md) if a property changes meaning.
3. Update code schema in `src/analytics/tracking-schema.ts` and typed helpers in `src/analytics/analytics-service.ts`.
4. Re-run staging QA from [qa-checklist.md](/Users/long.lnt/Desktop/Projects/lijiang-trip/analytics/qa-checklist.md).
