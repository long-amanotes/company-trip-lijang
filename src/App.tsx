import { Authenticated, Refine } from "@refinedev/core";
import routerProvider, {
  CatchAllNavigate,
  NavigateToResource,
  UnsavedChangesNotifier
} from "@refinedev/react-router";
import { dataProvider, liveProvider } from "@refinedev/supabase";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router";
import { Toaster } from "sonner";

import { AdminGuard } from "@/components/common/admin-guard";
import { LoadingScreen } from "@/components/common/loading-screen";
import { AppLayout } from "@/components/layout/app-layout";
import { accessControlProvider } from "@/providers/access-control-provider";
import authProvider from "@/providers/auth-provider";
import { AdminAllocationsPage } from "@/pages/admin/allocations";
import { AdminContentPage } from "@/pages/admin/content";
import { AdminFlightsPage } from "@/pages/admin/flights";
import { AdminQnaModerationPage } from "@/pages/admin/qna-moderation";
import { AdminSchedulePage } from "@/pages/admin/schedule";
import { AdminTrackerPage } from "@/pages/admin/tracker";
import { AuthCallbackPage } from "@/pages/auth-callback";
import { AdminPostsPage } from "@/modules/admin/posts/AdminPostsPage";
import { AnnouncementsPage } from "@/pages/announcements";
import { DashboardPage } from "@/pages/dashboard";
import { FlightsPage } from "@/pages/flights";
import { InfoPage } from "@/pages/info";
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
            name: "flights",
            list: "/flights"
          },
          {
            name: "schedule",
            list: "/schedule"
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
            name: "admin-tracker",
            list: "/admin/tracker",
            meta: { hide: true }
          },
          {
            name: "admin-allocations",
            list: "/admin/allocations",
            create: "/admin/allocations",
            meta: { hide: true }
          },
          {
            name: "admin-flights",
            list: "/admin/flights",
            create: "/admin/flights",
            edit: "/admin/flights/:id",
            meta: { hide: true }
          },
          {
            name: "admin-schedule",
            list: "/admin/schedule",
            edit: "/admin/schedule/:id",
            meta: { hide: true }
          },
          {
            name: "admin-content",
            list: "/admin/content",
            create: "/admin/content",
            edit: "/admin/content/:id",
            meta: { hide: true }
          },
          {
            name: "admin-qna",
            list: "/admin/qna",
            edit: "/admin/qna/:id",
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
            <Route path="/flights" element={<FlightsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/info" element={<InfoPage />} />
            <Route path="/qna" element={<QnaPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/:profileId" element={<ProfilePage />} />
            <Route path="/posts/:postId" element={<PostDetailPage />} />

            <Route
              path="/admin"
              element={
                <AdminGuard>
                  <Outlet />
                </AdminGuard>
              }
            >
              <Route index element={<NavigateToResource resource="admin-posts" />} />
              <Route path="posts" element={<AdminPostsPage />} />
              <Route path="tracker" element={<AdminTrackerPage />} />
              <Route path="allocations" element={<AdminAllocationsPage />} />
              <Route path="flights" element={<AdminFlightsPage />} />
              <Route path="schedule" element={<AdminSchedulePage />} />
              <Route path="content" element={<AdminContentPage />} />
              <Route path="qna" element={<AdminQnaModerationPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <UnsavedChangesNotifier />
        <Toaster richColors position="top-right" />
      </Refine>
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
