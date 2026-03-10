# Analytics Property Dictionary

## Base properties
- `event_name`: canonical snake_case event name.
- `timestamp`: ISO-8601 event time.
- `anonymous_id`: stable browser-level anonymous identifier before identification.
- `user_id`: authenticated user UUID, nullable before login.
- `session_id`: tab/session-scoped analytics session identifier.
- `role`: `guest`, `user`, or `admin`.
- `platform`: current platform, `web` in v1.
- `app_version`: frontend app version.
- `build_env`: `development`, `production`, or preview-like env value.
- `page_path`: exact pathname plus search for the current browser location.
- `page_name`: normalized route/page label.
- `screen_name`: normalized screen label.
- `module_name`: high-level route module.
- `source_tab`: previous module/tab where relevant.
- `destination_tab`: target module/tab where relevant.
- `referrer_url`: full referrer URL if available.
- `referring_domain`: referrer hostname if available.
- `utm_source`: first-touch or current stored UTM source.
- `utm_medium`: first-touch or current stored UTM medium.
- `utm_campaign`: first-touch or current stored UTM campaign.
- `device_type`: `desktop`, `tablet`, or `mobile`.
- `browser`: parsed browser family.
- `os`: parsed operating system family.
- `locale`: active browser/document locale.
- `timezone`: resolved browser timezone.
- `trip_id`: trip scope identifier, default `lijiang-2026`.

## Contextual properties
- `feature_name`: curated feature or interaction context, not raw UI copy.
- `content_id`: safe opaque identifier for tracked content detail surfaces.
- `content_kind`: normalized content kind such as `announcement`, `post`, or `guide`.
- `content_block_id`: guide/content block identifier.
- `content_block_title`: safe display title for a guide/content block.
- `activity_id`: journey activity-like item identifier.
- `flight_id`: canonical flight identifier.
- `route_id`: route or map path identifier.
- `section_key`: stable section identifier for tracked in-page sections.
- `question_id`: Q&A question identifier.
- `poll_id`: poll identifier.
- `announcement_id`: announcement identifier.
- `click_target`: curated control or destination key.
- `cta_name`: canonical CTA key.
- `interaction_type`: normalized interaction variant such as `route_open`, `filter_change`, `map_select`.
- `error_type`: error class or name.
- `error_code`: structured error code where available.
- `duration_ms`: dwell/transition/session duration in milliseconds.
- `scroll_bucket`: curated scroll milestone percentage such as `25`, `50`, `75`, or `100`.
- `consent_state`: `pending`, `granted`, or `denied`.

## Privacy classes
- `safe_identifier`: opaque IDs such as `flight_id`, `announcement_id`, `question_id`.
- `safe_context`: low-risk enum-like values such as `module_name`, `interaction_type`, `role`.
- `derived_metadata`: generated labels like `page_name`, `browser`, `device_type`.
- `sensitive_forbidden`: raw passport values, government ID, document body/content, admin notes, phone/email, free-form question or reply text, markdown/html bodies, private notes.

## Rules
- Never send raw text input values unless explicitly reviewed and approved.
- Never send passport numbers, government IDs, private admin notes, document content, or traveler private note content.
- Prefer opaque IDs and stable canonical keys over copied UI labels.
- New properties must be added to both the frontend schema and the taxonomy registry in the same change.
