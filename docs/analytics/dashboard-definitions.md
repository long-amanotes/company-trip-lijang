# Dashboard Definitions

## Overview
- Source: PostHog curated aggregates from `posthog-query`.
- KPIs:
- `Active viewers`: unique actors across tracked feature events in range.
- `Sessions`: unique `session_id` values in range.
- `Top module`: highest feature interest score in range.
- `Meaningful CTAs`: count of curated CTA events in range.
- Comparison: previous period with equal duration when compare mode is enabled.

## Feature Interest
- Dimensions: `Home`, `Announcements`, `Flights`, `Schedule`, `Q&A`, `Info`, `Profile`.
- Unique viewers: unique actors with at least one opening event for that feature.
- Total opens: count of feature opening events.
- Repeat opens: `max(total_opens - unique_viewers, 0)`.
- Average dwell time:
- Direct-route modules use `page_view` and `path_step_recorded` durations on that route.
- `Flights` and `Schedule` inherit `/journey` dwell from sessions that include those feature events.
- CTA CTR: `meaningful_cta_events / total_opens`.
- Interest score:
`0.35 * normalized_unique_viewers + 0.20 * normalized_repeat_opens + 0.25 * normalized_dwell_time + 0.20 * normalized_cta_ctr`

## Path Explorer
- Source: `path_step_recorded`.
- Count: raw count of source-to-destination transitions.
- Conversion rate: `transition_count / total_transitions_from_source`.
- Next-step distribution: top downstream destinations from the currently selected destination node.

## Funnels
- Source: funnel definitions from `analytics_funnel_definitions` plus curated events from PostHog.
- v1 logic: ordered actor-level step progression over the selected range.
- Step conversion: `step_n_count / step_(n-1)_count`.
- Step drop-off: `1 - step_conversion`.
- Total funnel conversion: `final_step_count / first_step_count`.

## Content Interest
- Source:
- `announcement_opened`
- `guide_section_expanded`
- Score:
`0.45 * open_rate + 0.20 * repeat_open_ratio + 0.35 * downstream_action_rate`
- v1 downstream action rate is available only where a safe downstream action exists; otherwise it remains `0`.

## Q&A Behavior
- Views: PostHog `qna_viewed`.
- Participation truth:
- `qa_questions`
- `qa_replies`
- `qa_likes`
- `qa_poll_votes`
- Anonymous ratio: anonymous questions divided by total questions in range.
- Peak usage time: hour bucket with most combined Q&A truth actions.

## Session Explorer
- Source: analytics events grouped by `session_id`, plus optional PostHog session recordings lookup.
- Low-quality session: `duration_ms < 30000` and meaningful event count `< 3`.
- Friction session: any `error_occurred` or rage-click heuristic from repeated `ui_click`.
- Health score: starts at `100` and subtracts for low quality, friction, and very low meaningful interaction.

## Session Explorer V2
- Source: `posthog-query` `sessions_v2` report, plus `profiles` and `user_active_views` enrichment.
- Session list: paginated server-side summaries filtered by query, friction, replay, and live presence.
- Selected session: ordered event timeline with `page_path`, content context, scroll milestones, section visibility, and replay availability.
- Live badge: user has a `user_active_views` record within the active presence TTL.

## Tracking Health
- Total events: raw analytics row count in range.
- Missing events: live phase 1 events with zero observations.
- Duplicate rate: duplicate expected-once events (`session_start`, `page_view`, `module_viewed`, `tab_opened`) within the same second/session.
- Schema mismatch: events missing required properties from the taxonomy.
- Volume anomaly: period-over-period delta at least `50%` and absolute delta at least `20`.
- Health score: weighted penalty score capped between `0` and `100`.
