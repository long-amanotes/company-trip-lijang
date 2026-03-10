# PostHog / analytics failure modes to avoid

## Context
This project has two analytics paths:
- V1 admin analytics reports still read historical data through `supabase/functions/posthog-query` -> PostHog HogQL.
- `sessions_v2` is Supabase-backed and reads mirrored session data from `page_views.metadata` where `metadata.source = "session_explorer_v2"`.

## Repeated PostHog pitfalls seen in production
1. `has(events.properties, '...')` can fail with `illegal_type_of_argument` because in this PostHog query environment `events.properties` is not reliably treated as a map.
2. `properties_group_custom` is not reliably available in this PostHog environment; queries using it can fail with `Unable to resolve field: properties_group_custom`.
3. Numeric properties like `duration_ms` and `scroll_bucket` can trigger `no_common_type` if mixed with string fallbacks using `coalesce(..., '')`.
4. Browser CORS / 502 errors after analytics requests often come from the edge function crashing with 500, not from real CORS misconfiguration.

## Safe patterns for `supabase/functions/posthog-query/index.ts`
- Prefer direct string-safe projections from `properties.<field>` for string fields.
- For numeric properties, use cast-only projections such as:
  - `ifNull(toString(accurateCastOrNull(properties.duration_ms, 'Float64')), '')`
  - `ifNull(toString(accurateCastOrNull(properties.scroll_bucket, 'Int32')), '')`
- Do not use `has(properties, ...)` or `properties_group_custom` unless verified against the live PostHog project.
- Keep a retry fallback in `loadEventRows()` that reruns HogQL without numeric projections if PostHog returns a 400 validation error. This prevents all V1 analytics tabs from hard failing.

## Safe patterns for V2 session explorer
- Mirror curated V2 events into `page_views` with `metadata.source = "session_explorer_v2"`.
- Read V2 only from `page_views` rows with that source marker.
- Existing admin overview / tracker code must filter `page_views` to `metadata.source === "posthog_mirror"` so V2 mirrors do not pollute legacy counts.

## Operational checklist when analytics breaks
1. Check the latest `posthog-query` edge function logs and deployment version first.
2. Distinguish V1 vs V2:
   - V1 failures usually mean HogQL / PostHog schema issues.
   - V2 failures usually mean Supabase mirror/query issues.
3. If the browser shows CORS after a 500, inspect the edge function error body/logs instead of changing CORS config.
4. After hotfixing the function, redeploy it immediately to Supabase and then push the matching commit to `main`.
5. If the UI still appears broken after deploy, hard refresh / clear service worker cache because the app is served through Workbox.

## Relevant code areas
- `supabase/functions/posthog-query/index.ts`
- `src/analytics/analytics-service.ts`
- `src/modules/admin/overview/hooks/useOverviewStats.ts`
- `src/modules/admin/operations/tracker/hooks/useUserTracker.ts`

## Fixes already applied during this incident
- `fix(core): correct posthog numeric property queries`
- `fix(core): avoid unsupported posthog property fields`
- `fix(core): retry posthog queries without numeric projections`
- `fix(core): restore analytics v1 and back sessions v2 with supabase`
