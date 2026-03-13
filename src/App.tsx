import { Authenticated, Refine } from "@refinedev/core";
import routerProvider, {
  CatchAllNavigate,
  NavigateToResource,
  UnsavedChangesNotifier
} from "@refinedev/react-router";
import { dataProvider, liveProvider } from "@refinedev/supabase";
import { lazy, Suspense, useEffect, useState, type ComponentType, type LazyExoticComponent } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Toaster } from "sonner";

import { AnalyticsProvider } from "@/analytics/analytics-provider";
import { AdminGuard } from "@/components/common/admin-guard";
import { DocumentLangSync } from "@/components/common/document-lang-sync";
import { LoadingScreen } from "@/components/common/loading-screen";
import { AppLayout } from "@/components/layout/app-layout";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { accessControlProvider } from "@/providers/access-control-provider";
import authProvider from "@/providers/auth-provider";
import { PublicHomePage } from "@/pages/public-home";
import { cancelIdleTask, scheduleIdleTask } from "@/shared/lib/idle";
import { supabaseClient } from "@/utility/supabase-client";

function lazyPage<TProps extends object = Record<string, never>>(
  loader: () => Promise<Record<string, unknown>>,
  exportName: string
): LazyExoticComponent<ComponentType<TProps>> {
  return lazy(async () => ({
    default: (await loader())[exportName] as ComponentType<TProps>
  }));
}

function withRouteFallback(Component: LazyExoticComponent<ComponentType>) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Component />
    </Suspense>
  );
}

const AuthCallbackPage = lazyPage(() => import("@/pages/auth-callback"), "AuthCallbackPage");
const DashboardPage = lazyPage(() => import("@/pages/dashboard"), "DashboardPage");
const AnnouncementsPage = lazyPage(() => import("@/pages/announcements"), "AnnouncementsPage");
const JourneyPage = lazyPage(() => import("@/pages/journey"), "JourneyPage");
const WeatherPage = lazyPage(() => import("@/pages/weather"), "WeatherPage");
const FlightsPage = lazyPage(() => import("@/pages/flights"), "FlightsPage");
const SchedulePage = lazyPage(() => import("@/pages/schedule"), "SchedulePage");
const InfoPage = lazyPage(() => import("@/pages/info"), "InfoPage");
const QnaPage = lazyPage(() => import("@/pages/qna"), "QnaPage");
const QnaDetailPage = lazyPage(() => import("@/pages/qna-detail"), "QnaDetailPage");
const ProfilePage = lazyPage(() => import("@/pages/profile"), "ProfilePage");
const PostDetailPage = lazyPage(() => import("@/pages/post-detail"), "PostDetailPage");
const NotFoundPage = lazyPage(() => import("@/pages/not-found"), "NotFoundPage");

const AdminLayout = lazyPage(() => import("@/modules/admin/layout/AdminLayout"), "AdminLayout");
const OverviewPage = lazyPage(() => import("@/modules/admin/overview/OverviewPage"), "OverviewPage");
const AnalyticsOverviewPage = lazyPage(() => import("@/modules/admin/analytics/AnalyticsOverviewPage"), "AnalyticsOverviewPage");
const AnalyticsFeatureInterestPage = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsFeatureInterestPage"),
  "AnalyticsFeatureInterestPage"
);
const AnalyticsPathExplorerPage = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsPathExplorerPage"),
  "AnalyticsPathExplorerPage"
);
const AnalyticsFunnelsPage = lazyPage(() => import("@/modules/admin/analytics/AnalyticsFunnelsPage"), "AnalyticsFunnelsPage");
const AnalyticsContentInterestPage = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsContentInterestPage"),
  "AnalyticsContentInterestPage"
);
const AnalyticsQnaBehaviorPage = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsQnaBehaviorPage"),
  "AnalyticsQnaBehaviorPage"
);
const AnalyticsSessionExplorerPage = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsSessionExplorerPage"),
  "AnalyticsSessionExplorerPage"
);
const AnalyticsSessionExplorerV2Page = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsSessionExplorerV2Page"),
  "AnalyticsSessionExplorerV2Page"
);
const AnalyticsTrackingHealthPage = lazyPage(
  () => import("@/modules/admin/analytics/AnalyticsTrackingHealthPage"),
  "AnalyticsTrackingHealthPage"
);
const UserTrackerPage = lazyPage(() => import("@/modules/admin/operations/tracker/UserTrackerPage"), "UserTrackerPage");
const AllocationsPage = lazyPage(() => import("@/modules/admin/operations/allocations/AllocationsPage"), "AllocationsPage");
const PresencePage = lazyPage(() => import("@/modules/admin/operations/presence/PresencePage"), "PresencePage");
const AdminFlightsPage = lazyPage(() => import("@/modules/admin/logistics/flights/FlightsPage"), "FlightsPage");
const AdminSchedulePage = lazyPage(() => import("@/modules/admin/logistics/schedule/SchedulePage"), "SchedulePage");
const AdminLocationsPage = lazyPage(() => import("@/modules/admin/logistics/locations/LocationsPage"), "LocationsPage");
const AdminContactsPage = lazyPage(() => import("@/modules/admin/logistics/contacts/ContactsPage"), "ContactsPage");
const JourneyComposerPage = lazyPage(
  () => import("@/modules/admin/logistics/journey/JourneyComposerPage"),
  "JourneyComposerPage"
);
const ContentLibraryPage = lazyPage(() => import("@/modules/admin/content/library/ContentLibraryPage"), "ContentLibraryPage");
const AdminAnnouncementsPage = lazyPage(
  () => import("@/modules/admin/content/announcements/AnnouncementsPage"),
  "AnnouncementsPage"
);
const QuestionsPage = lazyPage(() => import("@/modules/admin/community/questions/QuestionsPage"), "QuestionsPage");
const PollsPage = lazyPage(() => import("@/modules/admin/community/polls/PollsPage"), "PollsPage");
const AdminPostsPage = lazyPage(() => import("@/modules/admin/posts/AdminPostsPage"), "AdminPostsPage");
const AdminsPage = lazyPage(() => import("@/modules/admin/settings/admins/AdminsPage"), "AdminsPage");
const BuildVersionMonitor = lazyPage(() => import("@/components/common/build-version-monitor"), "BuildVersionMonitor");
const VercelAnalytics = lazy(async () => ({
  default: (await import("@vercel/analytics/react")).Analytics,
}));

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
  const shouldEnableVercelAnalytics = import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS !== "false";
  const [buildMonitorReady, setBuildMonitorReady] = useState(false);
  const [vercelAnalyticsReady, setVercelAnalyticsReady] = useState(() => !shouldEnableVercelAnalytics);

  useEffect(() => {
    if (buildMonitorReady) {
      return;
    }

    const idleHandle = scheduleIdleTask(() => {
      setBuildMonitorReady(true);
    }, { timeout: 900, fallbackDelay: 300 });

    return () => {
      cancelIdleTask(idleHandle);
    };
  }, [buildMonitorReady]);

  useEffect(() => {
    if (!shouldEnableVercelAnalytics || vercelAnalyticsReady) {
      return;
    }

    const idleHandle = scheduleIdleTask(() => {
      setVercelAnalyticsReady(true);
    }, { timeout: 1200, fallbackDelay: 400 });

    return () => {
      cancelIdleTask(idleHandle);
    };
  }, [shouldEnableVercelAnalytics, vercelAnalyticsReady]);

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
            <Route path="/auth/callback" element={withRouteFallback(AuthCallbackPage)} />

            <Route
              element={
                <Authenticated key="authenticated-app" fallback={<CatchAllNavigate to="/" />} loading={<LoadingScreen />}>
                  <AppLayout />
                </Authenticated>
              }
            >
              <Route path="/dashboard" element={withRouteFallback(DashboardPage)} />
              <Route path="/announcements" element={withRouteFallback(AnnouncementsPage)} />
              <Route path="/hub" element={<Navigate to="/dashboard" replace />} />
              <Route path="/journey" element={withRouteFallback(JourneyPage)} />
              <Route path="/weather" element={withRouteFallback(WeatherPage)} />
              <Route path="/flights" element={withRouteFallback(FlightsPage)} />
              <Route path="/schedule" element={withRouteFallback(SchedulePage)} />
              <Route path="/info" element={withRouteFallback(InfoPage)} />
              <Route path="/qna" element={withRouteFallback(QnaPage)} />
              <Route path="/qna/:questionId" element={withRouteFallback(QnaDetailPage)} />
              <Route path="/profile" element={withRouteFallback(ProfilePage)} />
              <Route path="/profile/:profileId" element={withRouteFallback(ProfilePage)} />
              <Route path="/posts/:postId" element={withRouteFallback(PostDetailPage)} />
            </Route>

            <Route
              path="/admin"
              element={
                <Authenticated key="authenticated-admin" fallback={<CatchAllNavigate to="/" />} loading={<LoadingScreen />}>
                  <AdminGuard>
                    {withRouteFallback(AdminLayout)}
                  </AdminGuard>
                </Authenticated>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={withRouteFallback(OverviewPage)} />
              <Route path="analytics/overview" element={withRouteFallback(AnalyticsOverviewPage)} />
              <Route path="analytics/feature-interest" element={withRouteFallback(AnalyticsFeatureInterestPage)} />
              <Route path="analytics/paths" element={withRouteFallback(AnalyticsPathExplorerPage)} />
              <Route path="analytics/funnels" element={withRouteFallback(AnalyticsFunnelsPage)} />
              <Route path="analytics/content-interest" element={withRouteFallback(AnalyticsContentInterestPage)} />
              <Route path="analytics/qna-behavior" element={withRouteFallback(AnalyticsQnaBehaviorPage)} />
              <Route path="analytics/sessions" element={withRouteFallback(AnalyticsSessionExplorerPage)} />
              <Route path="analytics/sessions-v2" element={withRouteFallback(AnalyticsSessionExplorerV2Page)} />
              <Route path="analytics/tracking-health" element={withRouteFallback(AnalyticsTrackingHealthPage)} />
              <Route path="operations/tracker" element={withRouteFallback(UserTrackerPage)} />
              <Route path="operations/allocations" element={withRouteFallback(AllocationsPage)} />
              <Route path="operations/presence" element={withRouteFallback(PresencePage)} />
              <Route path="logistics/flights" element={withRouteFallback(AdminFlightsPage)} />
              <Route path="logistics/schedule" element={withRouteFallback(AdminSchedulePage)} />
              <Route path="logistics/locations" element={withRouteFallback(AdminLocationsPage)} />
              <Route path="logistics/contacts" element={withRouteFallback(AdminContactsPage)} />
              <Route path="logistics/journey" element={withRouteFallback(JourneyComposerPage)} />
              <Route path="content/library" element={withRouteFallback(ContentLibraryPage)} />
              <Route path="content/announcements" element={withRouteFallback(AdminAnnouncementsPage)} />
              <Route path="community/questions" element={withRouteFallback(QuestionsPage)} />
              <Route path="community/polls" element={withRouteFallback(PollsPage)} />
              <Route path="posts" element={withRouteFallback(AdminPostsPage)} />
              <Route path="admins" element={withRouteFallback(AdminsPage)} />
            </Route>

            <Route path="*" element={withRouteFallback(NotFoundPage)} />
          </Routes>
          <UnsavedChangesNotifier />
          <DocumentLangSync />
          {buildMonitorReady ? (
            <Suspense fallback={null}>
              <BuildVersionMonitor />
            </Suspense>
          ) : null}
          <Toaster richColors position="top-right" />
          </Refine>
          {shouldEnableVercelAnalytics && vercelAnalyticsReady ? (
            <Suspense fallback={null}>
              <VercelAnalytics />
            </Suspense>
          ) : null}
        </AnalyticsProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
