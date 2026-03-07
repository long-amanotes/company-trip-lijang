import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, NavLink } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/providers/auth-provider";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useAdminRole } from "@/hooks/useAdminRole";
import Login from "@/modules/auth/pages/login";
import AuthCallback from "@/modules/auth/pages/auth-callback";
import TrackerPage from "@/modules/tracker/pages/tracker";
import FlightsCrudPage from "@/modules/flights-crud/pages/flights-crud";
import AllocationsCrudPage from "@/modules/flights-crud/pages/allocations-crud";
import ScheduleCrudPage from "@/modules/schedule-crud/pages/schedule-crud";
import ContentCrudPage from "@/modules/content-crud/pages/content-crud";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Plane, Calendar, FileText, Users, LogOut } from "lucide-react";

const queryClient = new QueryClient();

const NAV = [
  { to: "/tracker", icon: LayoutDashboard, label: "Tracker" },
  { to: "/flights", icon: Plane, label: "Flights" },
  { to: "/allocations", icon: Users, label: "Allocations" },
  { to: "/schedule", icon: Calendar, label: "Schedule" },
  { to: "/content", icon: FileText, label: "Content" },
];

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const { isAdmin, isLoading } = useAdminRole();

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Checking permissions...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <p className="text-sm text-muted-foreground">Access denied. Admin role required.</p>
        <button onClick={signOut} className="px-4 py-2 rounded-md bg-destructive text-destructive-foreground text-sm font-medium">Sign Out</button>
      </div>
    );
  }
  return <>{children}</>;
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen flex w-full bg-background">
      <aside className="hidden md:flex flex-col w-[220px] bg-sidebar border-r border-sidebar-border fixed inset-y-0 z-30">
        <div className="px-5 pt-6 pb-5">
          <h2 className="font-bold text-base text-sidebar-primary-foreground">Admin Panel</h2>
          <p className="text-[11px] text-sidebar-foreground/40 mt-0.5">Lijiang 2026</p>
        </div>
        <nav className="flex-1 px-3 flex flex-col gap-0.5">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all",
                  isActive ? "bg-sidebar-primary/15 text-sidebar-primary" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )
              }
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-sidebar-border flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">{user?.email}</p>
            <p className="text-[10px] text-sidebar-primary font-bold">ADMIN</p>
          </div>
          <button onClick={signOut} title="Sign out" className="text-sidebar-foreground/40 hover:text-sidebar-foreground">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>
      <main className="flex-1 md:ml-[220px]">{children}</main>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route
        path="/*"
        element={
          <AdminGuard>
            <AdminLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/tracker" replace />} />
                <Route path="/tracker" element={<TrackerPage />} />
                <Route path="/flights" element={<FlightsCrudPage />} />
                <Route path="/allocations" element={<AllocationsCrudPage />} />
                <Route path="/schedule" element={<ScheduleCrudPage />} />
                <Route path="/content" element={<ContentCrudPage />} />
                <Route path="*" element={<Navigate to="/tracker" replace />} />
              </Routes>
            </AdminLayout>
          </AdminGuard>
        }
      />
    </Routes>
  );
}

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light">
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
