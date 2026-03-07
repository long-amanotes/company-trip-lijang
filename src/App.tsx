import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/providers/auth-provider";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useUserRole } from "@/hooks/useUserRole";
import { AppLayout } from "@/components/shared/AppLayout";
import Index from "@/modules/dashboard/pages/index";
import Flights from "@/modules/flights/pages/flights";
import Schedule from "@/modules/schedule/pages/schedule";
import QnA from "@/modules/qna/pages/qna";
import Info from "@/modules/info/pages/info";
import Login from "@/modules/auth/pages/login";
import AuthCallback from "@/modules/auth/pages/auth-callback";
import NotFound from "@/pages/not-found";
import AdminFlights from "@/modules/admin/pages/admin-flights";
import AdminSchedule from "@/modules/admin/pages/admin-schedule";
import AdminContent from "@/modules/admin/pages/admin-content";
import AdminAnnouncements from "@/modules/admin/pages/admin-announcements";
import AdminSeatLayouts from "@/modules/admin/pages/admin-seat-layouts";
import AdminQnA from "@/modules/admin/pages/admin-qna";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoading } = useUserRole();
  if (isLoading) {
    return <div className="flex items-center justify-center py-20 text-muted-foreground">Checking permissions...</div>;
  }
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const location = useLocation();
  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/flights" element={<Flights />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/qna" element={<QnA />} />
                <Route path="/info" element={<Info />} />
                <Route path="/admin/flights" element={<AdminRoute><AdminFlights /></AdminRoute>} />
                <Route path="/admin/schedule" element={<AdminRoute><AdminSchedule /></AdminRoute>} />
                <Route path="/admin/content" element={<AdminRoute><AdminContent /></AdminRoute>} />
                <Route path="/admin/announcements" element={<AdminRoute><AdminAnnouncements /></AdminRoute>} />
                <Route path="/admin/seat-layouts" element={<AdminRoute><AdminSeatLayouts /></AdminRoute>} />
                <Route path="/admin/qna" element={<AdminRoute><AdminQnA /></AdminRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
