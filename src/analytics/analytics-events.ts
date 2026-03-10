export const analyticsEventNames = [
  "session_start",
  "session_end",
  "login_started",
  "login_succeeded",
  "logout_clicked",
  "page_view",
  "screen_view",
  "tab_opened",
  "ui_click",
  "error_occurred",
  "consent_updated",
  "home_viewed",
  "module_viewed",
  "path_step_recorded",
  "search_used",
  "announcement_opened",
  "flights_viewed",
  "flight_route_selected",
  "flight_detail_opened",
  "seat_map_opened",
  "seat_selected",
  "route_map_interacted",
  "schedule_viewed",
  "day_switched",
  "activity_card_opened",
  "activity_detail_opened",
  "schedule_map_viewed",
  "location_image_opened",
  "hotline_clicked_from_schedule",
  "qna_viewed",
  "question_created",
  "question_liked",
  "reply_created",
  "poll_viewed",
  "poll_voted",
  "info_viewed",
  "guide_section_expanded",
  "document_opened",
  "checklist_interacted",
  "hotline_clicked_from_info",
  "external_link_clicked",
  "profile_viewed",
  "profile_assignment_viewed",
  "flight_assignment_viewed",
  "hotel_assignment_viewed",
  "passport_status_viewed",
  "analytics_dashboard_viewed",
  "analytics_filter_applied",
  "insight_card_opened",
  "path_node_selected",
  "funnel_selected",
  "replay_opened",
  "tracking_health_viewed",
  "scroll_depth_reached",
  "page_section_viewed",
] as const;

export type AnalyticsEventName = (typeof analyticsEventNames)[number];

export type AnalyticsRole = "guest" | "user" | "admin";
export type AnalyticsConsentState = "pending" | "granted" | "denied";
export type AnalyticsSource = "client" | "server";
export type AnalyticsContentKind = "announcement" | "guide" | "page" | "post";
export type AnalyticsRolloutStatus =
  | "live_phase_1"
  | "planned_phase_2"
  | "planned_phase_3";

export type AnalyticsBaseProps = {
  anonymous_id: string;
  app_version: string;
  browser: string;
  build_env: string;
  destination_tab: string | null;
  device_type: string;
  event_name: AnalyticsEventName;
  locale: string;
  page_path: string;
  module_name: string | null;
  os: string;
  page_name: string | null;
  platform: "web";
  referrer_url: string | null;
  referring_domain: string | null;
  role: AnalyticsRole;
  screen_name: string | null;
  session_id: string;
  source_tab: string | null;
  timestamp: string;
  timezone: string;
  trip_id: string | null;
  user_id: string | null;
  utm_campaign: string | null;
  utm_medium: string | null;
  utm_source: string | null;
};

type SharedEventProps = {
  activity_id?: string | null;
  announcement_id?: string | null;
  click_target?: string | null;
  consent_state?: AnalyticsConsentState;
  content_id?: string | null;
  content_kind?: AnalyticsContentKind | null;
  content_block_id?: string | null;
  content_block_title?: string | null;
  cta_name?: string | null;
  destination_tab?: string | null;
  duration_ms?: number | null;
  error_code?: string | null;
  error_type?: string | null;
  feature_name?: string | null;
  flight_id?: string | null;
  interaction_type?: string | null;
  module_name?: string | null;
  page_name?: string | null;
  poll_id?: string | null;
  question_id?: string | null;
  route_id?: string | null;
  screen_name?: string | null;
  scroll_bucket?: number | null;
  section_key?: string | null;
  source_tab?: string | null;
};

export type AnalyticsEventPayloadMap = {
  session_start: SharedEventProps & {
    interaction_type?: "session_bootstrap" | "tab_open";
  };
  session_end: SharedEventProps;
  login_started: SharedEventProps;
  login_succeeded: SharedEventProps;
  logout_clicked: SharedEventProps;
  page_view: SharedEventProps;
  screen_view: SharedEventProps;
  tab_opened: SharedEventProps;
  ui_click: SharedEventProps;
  error_occurred: SharedEventProps;
  consent_updated: SharedEventProps & {
    consent_state: AnalyticsConsentState;
  };
  home_viewed: SharedEventProps;
  module_viewed: SharedEventProps;
  path_step_recorded: SharedEventProps;
  search_used: SharedEventProps;
  announcement_opened: SharedEventProps & {
    announcement_id?: string | null;
  };
  flights_viewed: SharedEventProps & {
    flight_id?: string | null;
    route_id?: string | null;
  };
  flight_route_selected: SharedEventProps & {
    route_id: string;
  };
  flight_detail_opened: SharedEventProps & {
    flight_id: string;
  };
  seat_map_opened: SharedEventProps & {
    flight_id: string;
  };
  seat_selected: SharedEventProps & {
    flight_id: string;
  };
  route_map_interacted: SharedEventProps & {
    route_id?: string | null;
  };
  schedule_viewed: SharedEventProps & {
    activity_id?: string | null;
  };
  day_switched: SharedEventProps;
  activity_card_opened: SharedEventProps & {
    activity_id: string;
  };
  activity_detail_opened: SharedEventProps & {
    activity_id: string;
  };
  schedule_map_viewed: SharedEventProps;
  location_image_opened: SharedEventProps & {
    activity_id?: string | null;
  };
  hotline_clicked_from_schedule: SharedEventProps;
  qna_viewed: SharedEventProps;
  question_created: SharedEventProps & {
    question_id: string;
  };
  question_liked: SharedEventProps & {
    question_id: string;
  };
  reply_created: SharedEventProps & {
    question_id: string;
  };
  poll_viewed: SharedEventProps & {
    poll_id: string;
  };
  poll_voted: SharedEventProps & {
    poll_id: string;
  };
  info_viewed: SharedEventProps;
  guide_section_expanded: SharedEventProps & {
    content_block_id: string;
    content_block_title: string;
  };
  document_opened: SharedEventProps & {
    content_block_id?: string | null;
    content_block_title?: string | null;
  };
  checklist_interacted: SharedEventProps & {
    content_block_id?: string | null;
    content_block_title?: string | null;
  };
  hotline_clicked_from_info: SharedEventProps;
  external_link_clicked: SharedEventProps;
  profile_viewed: SharedEventProps;
  profile_assignment_viewed: SharedEventProps;
  flight_assignment_viewed: SharedEventProps & {
    flight_id?: string | null;
  };
  hotel_assignment_viewed: SharedEventProps;
  passport_status_viewed: SharedEventProps;
  analytics_dashboard_viewed: SharedEventProps;
  analytics_filter_applied: SharedEventProps;
  insight_card_opened: SharedEventProps;
  path_node_selected: SharedEventProps;
  funnel_selected: SharedEventProps;
  replay_opened: SharedEventProps;
  tracking_health_viewed: SharedEventProps;
  scroll_depth_reached: SharedEventProps & {
    scroll_bucket: number;
  };
  page_section_viewed: SharedEventProps & {
    section_key: string;
  };
};
