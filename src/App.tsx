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

import { AdminGuard } from "@/components/common/admin-guard";
import { DocumentLangSync } from "@/components/common/document-lang-sync";
import { LoadingScreen } from "@/components/common/loading-screen";
import { AppLayout } from "@/components/layout/app-layout";
import { accessControlProvider } from "@/providers/access-control-provider";
import authProvider from "@/providers/auth-provider";
import { AuthCallbackPage } from "@/pages/auth-callback";
import { AdminPostsPage } from "@/modules/admin/posts/AdminPostsPage";
import { AdminLayout } from "@/modules/admin/layout/AdminLayout";
import { OverviewPage } from "@/modules/admin/overview/OverviewPage";
import { UserTrackerPage } from "@/modules/admin/operations/tracker/UserTrackerPage";
import { AllocationsPage } from "@/modules/admin/operations/allocations/AllocationsPage";
import { ContactsPage as AdminContactsPage } from "@/modules/admin/logistics/contacts/ContactsPage";
import { FlightsPage as AdminFlightsPage } from "@/modules/admin/logistics/flights/FlightsPage";
import { JourneyComposerPage } from "@/modules/admin/logistics/journey/JourneyComposerPage";
import { LocationsPage as AdminLocationsPage } from "@/modules/admin/logistics/locations/LocationsPage";
import { SchedulePage as AdminSchedulePage } from "@/modules/admin/logistics/schedule/SchedulePage";
import { ContentLibraryPage } from "@/modules/admin/content/library/ContentLibraryPage";
import { AnnouncementsPage as AdminAnnouncementsPage } from "@/modules/admin/content/announcements/AnnouncementsPage";
import { QuestionsPage } from "@/modules/admin/community/questions/QuestionsPage";
import { PollsPage } from "@/modules/admin/community/polls/PollsPage";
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
import { SchedulePage } from "@/pages/schedule";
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
            <Route path="/flights" element={<FlightsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/info" element={<InfoPage />} />
            <Route path="/qna" element={<QnaPage />} />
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
            <Route path="operations/tracker" element={<UserTrackerPage />} />
            <Route path="operations/allocations" element={<AllocationsPage />} />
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
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <UnsavedChangesNotifier />
        <DocumentLangSync />
        <Toaster richColors position="top-right" />
      </Refine>
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
