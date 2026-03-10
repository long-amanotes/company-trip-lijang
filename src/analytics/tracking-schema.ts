import type {
  AnalyticsEventName,
  AnalyticsRolloutStatus,
  AnalyticsSource,
} from "@/analytics/analytics-events";

export type AnalyticsSchemaEntry = {
  dashboardUsage: string[];
  description: string;
  moduleOwner: string;
  optionalProperties: string[];
  owner: string;
  privacyNotes: string;
  requiredProperties: string[];
  rolloutStatus: AnalyticsRolloutStatus;
  schemaVersion: number;
  source: AnalyticsSource;
  trigger: string;
};

const sharedRequiredProperties = [
  "anonymous_id",
  "app_version",
  "browser",
  "build_env",
  "device_type",
  "event_name",
  "locale",
  "os",
  "page_path",
  "page_name",
  "platform",
  "role",
  "screen_name",
  "session_id",
  "timestamp",
  "timezone",
];

function entry(
  description: string,
  trigger: string,
  owner: string,
  moduleOwner: string,
  source: AnalyticsSource,
  requiredProperties: string[] = [],
  optionalProperties: string[] = [],
  dashboardUsage: string[] = [],
  privacyNotes = "Do not include raw passport, government ID, private notes, or free-form document content.",
  rolloutStatus: AnalyticsRolloutStatus = "live_phase_1",
): AnalyticsSchemaEntry {
  return {
    dashboardUsage,
    description,
    moduleOwner,
    optionalProperties,
    owner,
    privacyNotes,
    requiredProperties: [...sharedRequiredProperties, ...requiredProperties],
    rolloutStatus,
    schemaVersion: 1,
    source,
    trigger,
  };
}

export const trackingSchema: Record<AnalyticsEventName, AnalyticsSchemaEntry> = {
  session_start: entry("Begins an analytics session.", "First trackable route after a session is created.", "Product", "Core", "client", [], ["interaction_type", "referrer_url"], ["Overview", "Session Explorer"]),
  session_end: entry("Ends an analytics session.", "Window/tab unload or explicit reset.", "Product", "Core", "client", ["duration_ms"], ["error_type"], ["Session Explorer"]),
  login_started: entry("User initiated login.", "Auth0 redirect flow starts.", "Product", "Auth", "client", [], [], ["Overview", "Funnels"]),
  login_succeeded: entry("User completed login.", "Supabase session becomes authenticated.", "Product", "Auth", "client", [], [], ["Overview", "Funnels"]),
  logout_clicked: entry("User clicked logout.", "Logout action is triggered from client UI.", "Product", "Auth", "client", [], [], ["Overview"]),
  page_view: entry("Tracked route view.", "Pathname/search changes to a new route.", "Product", "Core", "client", [], ["duration_ms"], ["Overview", "Path Explorer", "Tracking Health"]),
  screen_view: entry("Reserved screen-level view for future mobile-like surfaces.", "Planned for richer screen abstractions.", "Product", "Core", "client", [], [], ["Tracking Health"], undefined, "planned_phase_2"),
  tab_opened: entry("Tracked tab switch.", "User switches within local tabbed UI.", "Product", "Core", "client", [], [], ["Feature Interest", "Path Explorer"]),
  ui_click: entry("Meaningful curated UI click.", "User clicks tracked CTA or control.", "Product", "Core", "client", ["click_target"], ["cta_name", "interaction_type", "feature_name"], ["Tracking Health", "Session Explorer"]),
  error_occurred: entry("Client-side error captured for friction analysis.", "Window error or unhandled rejection fired.", "Product", "Core", "client", ["error_type"], ["error_code"], ["Overview", "Tracking Health", "Session Explorer"]),
  consent_updated: entry("Analytics consent state changed.", "User grants or denies analytics consent.", "Product", "Core", "client", ["consent_state"], [], ["Tracking Health"]),
  home_viewed: entry("Home dashboard feed viewed.", "Dashboard page becomes active.", "Product", "Home", "client", [], [], ["Feature Interest", "Overview"]),
  module_viewed: entry("Module became active for a route.", "Route tracker resolves a module name.", "Product", "Core", "client", ["module_name"], [], ["Feature Interest", "Path Explorer", "Overview"]),
  path_step_recorded: entry("Transition from one route/module to another.", "Navigation occurs from one tracked route to the next.", "Product", "Core", "client", ["source_tab", "destination_tab", "duration_ms"], [], ["Path Explorer", "Feature Interest"]),
  search_used: entry("Reserved search event.", "Planned when app-wide search becomes live.", "Product", "Core", "client", [], [], ["Feature Interest"], undefined, "planned_phase_2"),
  announcement_opened: entry("Announcement content opened from teaser, archive, or detail.", "User opens an announcement surface.", "Product", "Content", "client", ["announcement_id"], ["click_target"], ["Content Interest", "Overview"]),
  flights_viewed: entry("Flight-focused journey interaction occurred.", "User filters/selects a flight-focused journey experience.", "Product", "Journey", "client", [], ["flight_id", "route_id"], ["Feature Interest", "Overview"]),
  flight_route_selected: entry("Flight route selection changed.", "User selects a specific route representation.", "Product", "Journey", "client", ["route_id"], [], ["Path Explorer"]),
  flight_detail_opened: entry("Flight detail opened.", "User selects a flight item in Journey.", "Product", "Journey", "client", ["flight_id"], [], ["Feature Interest", "Session Explorer"]),
  seat_map_opened: entry("Seat map CTA opened.", "User opens seat map external link.", "Product", "Journey", "client", ["flight_id"], ["cta_name"], ["Feature Interest", "Content Interest"]),
  seat_selected: entry("Reserved seat selection event.", "Planned when seat selection becomes a live flow.", "Product", "Journey", "client", ["flight_id"], [], ["Feature Interest"], undefined, "planned_phase_2"),
  route_map_interacted: entry("User interacted with route map.", "Journey map selection or focus interaction.", "Product", "Journey", "client", [], ["route_id", "interaction_type"], ["Feature Interest", "Session Explorer"]),
  schedule_viewed: entry("Schedule-focused journey interaction occurred.", "User views timeline/day/activity flows in Journey.", "Product", "Journey", "client", [], ["activity_id"], ["Feature Interest", "Overview"]),
  day_switched: entry("Reserved day switch event.", "Planned when Journey adds explicit day segmented navigation.", "Product", "Journey", "client", [], [], ["Feature Interest"], undefined, "planned_phase_2"),
  activity_card_opened: entry("Journey activity card opened.", "User selects an activity card in timeline.", "Product", "Journey", "client", ["activity_id"], [], ["Feature Interest", "Session Explorer"]),
  activity_detail_opened: entry("Journey detail panel opened for activity-like content.", "User opens detail state for an activity/stay/transfer item.", "Product", "Journey", "client", ["activity_id"], [], ["Feature Interest", "Content Interest"]),
  schedule_map_viewed: entry("Reserved schedule map page event.", "Planned if schedule map becomes an explicit standalone surface.", "Product", "Journey", "client", [], [], ["Feature Interest"], undefined, "planned_phase_2"),
  location_image_opened: entry("Journey image lightbox opened.", "User opens a destination image.", "Product", "Journey", "client", [], ["activity_id"], ["Content Interest", "Session Explorer"]),
  hotline_clicked_from_schedule: entry("Journey hotline CTA clicked.", "User clicks hotline from Journey detail/contact block.", "Product", "Journey", "client", [], ["cta_name"], ["Content Interest", "Feature Interest"]),
  qna_viewed: entry("Public Q&A surface viewed.", "Landing widget or future dedicated Q&A route is viewed.", "Product", "Q&A", "client", [], [], ["Q&A Behavior", "Overview"]),
  question_created: entry("Question created successfully.", "Public Q&A submission succeeds.", "Product", "Q&A", "client", ["question_id"], [], ["Q&A Behavior", "Funnels"]),
  question_liked: entry("Reserved question like event.", "Planned when liking is available on live user surface.", "Product", "Q&A", "client", ["question_id"], [], ["Q&A Behavior"], undefined, "planned_phase_2"),
  reply_created: entry("Reserved reply creation event.", "Planned when replying is available on live user surface.", "Product", "Q&A", "client", ["question_id"], [], ["Q&A Behavior"], undefined, "planned_phase_2"),
  poll_viewed: entry("Reserved poll view event.", "Planned when poll surface becomes live.", "Product", "Q&A", "client", ["poll_id"], [], ["Q&A Behavior"], undefined, "planned_phase_2"),
  poll_voted: entry("Reserved poll vote truth event.", "Planned when live poll voting is instrumented.", "Product", "Q&A", "server", ["poll_id"], [], ["Q&A Behavior"], undefined, "planned_phase_2"),
  info_viewed: entry("Trip guide page viewed.", "Info route becomes active.", "Product", "Info", "client", [], [], ["Feature Interest", "Overview"]),
  guide_section_expanded: entry("Info guide section expanded.", "Accordion section is opened on the Info page.", "Product", "Info", "client", ["content_block_id", "content_block_title"], [], ["Content Interest", "Feature Interest"]),
  document_opened: entry("Reserved document open event.", "Planned when linked documents are live.", "Product", "Info", "client", [], ["content_block_id", "content_block_title"], ["Content Interest"], undefined, "planned_phase_2"),
  checklist_interacted: entry("Reserved checklist interaction.", "Planned when checklist content becomes live.", "Product", "Info", "client", [], ["content_block_id", "content_block_title"], ["Content Interest"], undefined, "planned_phase_2"),
  hotline_clicked_from_info: entry("Reserved info hotline click.", "Planned when Info page surfaces hotline CTAs.", "Product", "Info", "client", [], [], ["Content Interest"], undefined, "planned_phase_2"),
  external_link_clicked: entry("External trip guide link clicked.", "User clicks a curated external reference from Info.", "Product", "Info", "client", ["click_target"], ["cta_name"], ["Content Interest"]),
  profile_viewed: entry("Traveler profile viewed.", "Profile page becomes active.", "Product", "Profile", "client", [], [], ["Feature Interest", "Overview"]),
  profile_assignment_viewed: entry("Traveler logistics assignment block viewed.", "Profile page renders assignment summary.", "Product", "Profile", "client", [], [], ["Feature Interest"]),
  flight_assignment_viewed: entry("Traveler flight allocation viewed.", "Profile page renders outbound/return flight block.", "Product", "Profile", "client", [], ["flight_id"], ["Feature Interest"]),
  hotel_assignment_viewed: entry("Traveler hotel allocation viewed.", "Profile page renders hotel card.", "Product", "Profile", "client", [], [], ["Feature Interest"]),
  passport_status_viewed: entry("Traveler passport/visa status viewed.", "Profile page renders private document status to authorized viewer.", "Product", "Profile", "client", [], [], ["Feature Interest", "Tracking Health"], "Only send status-view metadata. Never include raw status notes or document values."),
  analytics_dashboard_viewed: entry("Admin analytics dashboard viewed.", "Analytics overview page becomes active.", "Product", "Admin Analytics", "client", [], [], ["Overview"]),
  analytics_filter_applied: entry("Admin analytics filter updated.", "Admin changes date range or report filter.", "Product", "Admin Analytics", "client", ["interaction_type"], [], ["Overview", "Tracking Health"]),
  insight_card_opened: entry("Admin insight card opened.", "Admin drills into a metric or insight card.", "Product", "Admin Analytics", "client", ["click_target"], ["feature_name"], ["Overview"]),
  path_node_selected: entry("Admin path explorer node selected.", "Admin selects a node in path explorer.", "Product", "Admin Analytics", "client", ["click_target"], [], ["Path Explorer"]),
  funnel_selected: entry("Admin funnel selected.", "Admin switches or opens a funnel definition.", "Product", "Admin Analytics", "client", ["click_target"], [], ["Funnels"]),
  replay_opened: entry("Admin opened an external replay deep-link.", "Admin clicks replay deep link from sessions page.", "Product", "Admin Analytics", "client", ["click_target"], ["cta_name"], ["Session Explorer"]),
  tracking_health_viewed: entry("Admin opened tracking health.", "Tracking health page becomes active.", "Product", "Admin Analytics", "client", [], [], ["Tracking Health"]),
  scroll_depth_reached: entry("User hit a tracked scroll milestone.", "Scroll progress crosses a curated bucket on a content-heavy page.", "Product", "Core", "client", ["scroll_bucket"], ["content_id", "content_kind"], ["Session Explorer"]),
  page_section_viewed: entry("A tracked content section entered the viewport.", "A monitored content section becomes visible in the viewport.", "Product", "Core", "client", ["section_key"], ["content_id", "content_kind"], ["Session Explorer"]),
};

export function getSchemaEntry(eventName: AnalyticsEventName) {
  return trackingSchema[eventName];
}
