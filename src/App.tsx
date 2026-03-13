import { Authenticated, Refine } from "@refinedev/core";
import routerProvider, {
  CatchAllNavigate,
  NavigateToResource,
  UnsavedChangesNotifier
} from "@refinedev/react-router";
import { dataProvider, liveProvider } from "@refinedev/supabase";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Toaster } from "sonner";

import { AnalyticsProvider } from "@/analytics/analytics-provider";
import { AdminGuard } from "@/components/common/admin-guard";
import { BuildVersionMonitor } from "@/components/common/build-version-monitor";
import { DocumentLangSync } from "@/components/common/document-lang-sync";
import { LoadingScreen } from "@/components/common/loading-screen";
import { AppLayout } from "@/components/layout/app-layout";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { AnalyticsContentInterestPage } from "@/modules/admin/analytics/AnalyticsContentInterestPage";
import { AnalyticsFeatureInterestPage } from "@/modules/admin/analytics/AnalyticsFeatureInterestPage";
import { AnalyticsFunnelsPage } from "@/modules/admin/analytics/AnalyticsFunnelsPage";
import { AnalyticsOverviewPage } from "@/modules/admin/analytics/AnalyticsOverviewPage";
import { AnalyticsPathExplorerPage } from "@/modules/admin/analytics/AnalyticsPathExplorerPage";
import { AnalyticsQnaBehaviorPage } from "@/modules/admin/analytics/AnalyticsQnaBehaviorPage";
import { AnalyticsSessionExplorerPage } from "@/modules/admin/analytics/AnalyticsSessionExplorerPage";
import { AnalyticsSessionExplorerV2Page } from "@/modules/admin/analytics/AnalyticsSessionExplorerV2Page";
import { AnalyticsTrackingHealthPage } from "@/modules/admin/analytics/AnalyticsTrackingHealthPage";
import { accessControlProvider } from "@/providers/access-control-provider";
import authProvider from "@/providers/auth-provider";
import { AuthCallbackPage } from "@/pages/auth-callback";
import { AdminPostsPage } from "@/modules/admin/posts/AdminPostsPage";
import { AdminLayout } from "@/modules/admin/layout/AdminLayout";
import { OverviewPage } from "@/modules/admin/overview/OverviewPage";
import { UserTrackerPage } from "@/modules/admin/operations/tracker/UserTrackerPage";
import { AllocationsPage } from "@/modules/admin/operations/allocations/AllocationsPage";
import { PresencePage } from "@/modules/admin/operations/presence/PresencePage";
import { ContactsPage as AdminContactsPage } from "@/modules/admin/logistics/contacts/ContactsPage";
import { FlightsPage as AdminFlightsPage } from "@/modules/admin/logistics/flights/FlightsPage";
import { JourneyComposerPage } from "@/modules/admin/logistics/journey/JourneyComposerPage";
import { LocationsPage as AdminLocationsPage } from "@/modules/admin/logistics/locations/LocationsPage";
import { SchedulePage as AdminSchedulePage } from "@/modules/admin/logistics/schedule/SchedulePage";
import { ContentLibraryPage } from "@/modules/admin/content/library/ContentLibraryPage";
import { AnnouncementsPage as AdminAnnouncementsPage } from "@/modules/admin/content/announcements/AnnouncementsPage";
import { QuestionsPage } from "@/modules/admin/community/questions/QuestionsPage";
import { PollsPage } from "@/modules/admin/community/polls/PollsPage";
import { AdminsPage } from "@/modules/admin/settings/admins/AdminsPage";
import { AnnouncementsPage } from "@/pages/announcements";
import { DashboardPage } from "@/pages/dashboard";
import { FlightsPage } from "@/pages/flights";
import { InfoPage } from "@/pages/info";
import { JourneyPage } from "@/pages/journey";
import { NotFoundPage } from "@/pages/not-found";
import { PostDetailPage } from "@/pages/post-detail";
import { ProfilePage } from "@/pages/profile";
import { PublicHomePage } from "@/pages/public-home";
import { QnaPage } from "@/pages/qna";
import { QnaDetailPage } from "@/pages/qna-detail";
import { SchedulePage } from "@/pages/schedule";
import { WeatherPage } from "@/pages/weather";
import { supabaseClient } from "@/utility/supabase-client";

const queryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,
      retry: 1
    },
    mutations: {
      retry: 1
    }
  }
};

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AnalyticsProvider>
          <Refine
          dataProvider={dataProvider(supabaseClient)}
          liveProvider={liveProvider(supabaseClient)}
          authProvider={authProvider}
          accessControlProvider={accessControlProvider}
          routerProvider={routerProvider}
          resources={[
          {
            name: "dashboard",
            list: "/dashboard"
          },
          {
            name: "announcements",
            list: "/announcements",
            meta: { hide: true }
          },
          {
            name: "hub",
            list: "/hub",
            meta: { hide: true }
          },
          {
            name: "journey",
            list: "/journey"
          },
          {
            name: "weather",
            list: "/weather"
          },
          {
            name: "info",
            list: "/info"
          },
          {
            name: "qna",
            list: "/qna"
          },
          {
            name: "profile",
            list: "/profile",
            show: "/profile/:profileId",
            meta: { hide: true }
          },
          {
            name: "admin-overview",
            list: "/admin/overview",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-overview",
            list: "/admin/analytics/overview",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-feature-interest",
            list: "/admin/analytics/feature-interest",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-paths",
            list: "/admin/analytics/paths",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-funnels",
            list: "/admin/analytics/funnels",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-content-interest",
            list: "/admin/analytics/content-interest",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-qna-behavior",
            list: "/admin/analytics/qna-behavior",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-sessions",
            list: "/admin/analytics/sessions",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-sessions-v2",
            list: "/admin/analytics/sessions-v2",
            meta: { hide: true }
          },
          {
            name: "admin-analytics-tracking-health",
            list: "/admin/analytics/tracking-health",
            meta: { hide: true }
          },
          {
            name: "admin-tracker",
            list: "/admin/operations/tracker",
            meta: { hide: true }
          },
          {
            name: "admin-allocations",
            list: "/admin/operations/allocations",
            meta: { hide: true }
          },
          {
            name: "admin-flights",
            list: "/admin/logistics/flights",
            meta: { hide: true }
          },
          {
            name: "admin-schedule",
            list: "/admin/logistics/schedule",
            meta: { hide: true }
          },
          {
            name: "admin-locations",
            list: "/admin/logistics/locations",
            meta: { hide: true }
          },
          {
            name: "admin-contacts",
            list: "/admin/logistics/contacts",
            meta: { hide: true }
          },
          {
            name: "admin-journey-composer",
            list: "/admin/logistics/journey",
            meta: { hide: true }
          },
          {
            name: "admin-content-library",
            list: "/admin/content/library",
            meta: { hide: true }
          },
          {
            name: "admin-announcements",
            list: "/admin/content/announcements",
            meta: { hide: true }
          },
          {
            name: "admin-questions",
            list: "/admin/community/questions",
            meta: { hide: true }
          },
          {
            name: "admin-polls",
            list: "/admin/community/polls",
            meta: { hide: true }
          },
          {
            name: "admin-posts",
            list: "/admin/posts",
            create: "/admin/posts",
            edit: "/admin/posts/:id",
            meta: { hide: true }
          },
          {
            name: "admin-admins",
            list: "/admin/admins",
            meta: { hide: true }
          },
          {
            name: "page_views",
            meta: { hide: true }
          },
          {
            name: "user_allocations",
            meta: { hide: true }
          },
          {
            name: "content_blocks",
            meta: { hide: true }
          },
          {
            name: "qa_questions",
            meta: { hide: true }
          }
        ]}
        options={{
          syncWithLocation: true,
          warnWhenUnsavedChanges: true,
          mutationMode: "undoable",
          undoableTimeout: 8000,
          projectId: "amanotes-lijiang-trip-2026",
          reactQuery: {
            clientConfig: queryClientConfig
          }
        }}
        >
          <Routes>
            <Route
              path="/"
              element={
                <Authenticated key="authenticated-home" fallback={<PublicHomePage />} loading={<LoadingScreen />}>
                  <NavigateToResource resource="dashboard" />
                </Authenticated>
              }
            />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            <Route
              element={
                <Authenticated key="authenticated-app" fallback={<CatchAllNavigate to="/" />} loading={<LoadingScreen />}>
                  <AppLayout />
                </Authenticated>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/hub" element={<Navigate to="/dashboard" replace />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/flights" element={<FlightsPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/info" element={<InfoPage />} />
              <Route path="/qna" element={<QnaPage />} />
              <Route path="/qna/:questionId" element={<QnaDetailPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:profileId" element={<ProfilePage />} />
              <Route path="/posts/:postId" element={<PostDetailPage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <Authenticated key="authenticated-admin" fallback={<CatchAllNavigate to="/" />} loading={<LoadingScreen />}>
                  <AdminGuard>
                    <AdminLayout />
                  </AdminGuard>
                </Authenticated>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<OverviewPage />} />
              <Route path="analytics/overview" element={<AnalyticsOverviewPage />} />
              <Route path="analytics/feature-interest" element={<AnalyticsFeatureInterestPage />} />
              <Route path="analytics/paths" element={<AnalyticsPathExplorerPage />} />
              <Route path="analytics/funnels" element={<AnalyticsFunnelsPage />} />
              <Route path="analytics/content-interest" element={<AnalyticsContentInterestPage />} />
              <Route path="analytics/qna-behavior" element={<AnalyticsQnaBehaviorPage />} />
              <Route path="analytics/sessions" element={<AnalyticsSessionExplorerPage />} />
              <Route path="analytics/sessions-v2" element={<AnalyticsSessionExplorerV2Page />} />
              <Route path="analytics/tracking-health" element={<AnalyticsTrackingHealthPage />} />
              <Route path="operations/tracker" element={<UserTrackerPage />} />
              <Route path="operations/allocations" element={<AllocationsPage />} />
              <Route path="operations/presence" element={<PresencePage />} />
              <Route path="logistics/flights" element={<AdminFlightsPage />} />
              <Route path="logistics/schedule" element={<AdminSchedulePage />} />
              <Route path="logistics/locations" element={<AdminLocationsPage />} />
              <Route path="logistics/contacts" element={<AdminContactsPage />} />
              <Route path="logistics/journey" element={<JourneyComposerPage />} />
              <Route path="content/library" element={<ContentLibraryPage />} />
              <Route path="content/announcements" element={<AdminAnnouncementsPage />} />
              <Route path="community/questions" element={<QuestionsPage />} />
              <Route path="community/polls" element={<PollsPage />} />
              <Route path="posts" element={<AdminPostsPage />} />
              <Route path="admins" element={<AdminsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <UnsavedChangesNotifier />
          <DocumentLangSync />
          <BuildVersionMonitor />
          <Toaster richColors position="top-right" />
          </Refine>
          {import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS !== "false" ? <Analytics /> : null}
        </AnalyticsProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
