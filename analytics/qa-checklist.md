# Analytics QA Checklist

## Pre-release
- Confirm PostHog keys, host, project ID, and replay template are configured for the target environment.
- Confirm `posthog-query` and `analytics-truth-event` edge functions are deployed.
- Confirm replay is disabled by default unless the environment explicitly enables it.
- Confirm admin analytics routes require authenticated admin access.

## Identity and consent
- Start as anonymous and verify `anonymous_id` is created once and reused before login.
- Complete login and verify the same browser session keeps the anonymous lineage while gaining `user_id`.
- Verify `login_succeeded` fires only on a real sign-in, not every page reload.
- In a consent-required region, verify no analytics are captured until consent is granted.
- Change consent and verify `consent_updated` matches the exact state transition.

## Home and announcements
- Open `/dashboard` and verify `home_viewed`.
- Open a pinned announcement teaser and verify `announcement_opened` with `announcement_id`.
- Open the archive CTA and verify `announcement_opened` with a curated `click_target`.
- Open a post thread from the dashboard and verify `ui_click` includes safe `content_id` and `content_kind`.

## Journey
- Open `/journey` and verify `schedule_viewed`.
- Switch to the flight filter and verify `flights_viewed`.
- Select a flight card and verify `flight_detail_opened`.
- Open the seat map and verify `seat_map_opened` with `flight_id`.
- Select an activity/transfer/stay item and verify `activity_card_opened` and `activity_detail_opened`.
- Click the map on a flight item and verify `route_map_interacted` with `feature_name=flights_map`.
- Click the map on a non-flight item and verify `route_map_interacted` with `feature_name=schedule_map`.
- Open the image lightbox and verify `location_image_opened` without leaking note content.
- Use the hotline CTA and verify `hotline_clicked_from_schedule`.

## Info
- Open `/info` and verify `info_viewed`.
- Expand each accordion section once and verify `guide_section_expanded` with safe `content_block_id` and `content_block_title`.
- Scroll through `/info` and verify `scroll_depth_reached` at the curated buckets only once per bucket.
- Expand and view a guide section and verify `page_section_viewed` with `section_key`.
- Click an external info link and verify `external_link_clicked`.
- Confirm no markdown/body text appears in the payload.

## Q&A
- Open the public widget and verify `qna_viewed`.
- Submit a question and verify `question_created` with `question_id` only.
- Confirm the payload does not include raw question text, guest email, or guest name.

## Profile
- Open `/profile/:id` and verify `profile_viewed`.
- Confirm `profile_assignment_viewed`, `flight_assignment_viewed`, and `hotel_assignment_viewed`.
- If private details are visible, verify `passport_status_viewed` fires without raw document fields.
- Click a hotline CTA and verify a safe `ui_click` payload.
- Confirm replay masking hides sensitive profile blocks.

## Admin analytics
- Open `/admin/analytics/overview` and verify `analytics_dashboard_viewed`.
- Change date range and compare toggle and verify `analytics_filter_applied`.
- Open an insight card and verify `insight_card_opened`.
- Select a path node and verify `path_node_selected`.
- Select a funnel and verify `funnel_selected`.
- Open a replay link and verify `replay_opened`.
- Open tracking health and verify `tracking_health_viewed`.
- Open `/admin/analytics/sessions-v2` and verify the timeline shows exact `page_path`, content context, and live location for authenticated users.

## Safety checks
- Spot-check PostHog live events to confirm no passport, government ID, phone, email, admin note, markdown, or document body fields.
- Confirm `page_view` and `module_viewed` do not duplicate on rerender or StrictMode remount.
- Confirm admin analytics cards match the underlying raw event counts for the same range.
- Confirm tracking health reports missing events or duplicates when you intentionally disable/break one instrumented action in staging.
