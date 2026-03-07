import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Home, Plane, Calendar, MessageCircle, BookOpen, Menu, X, Bell, Search, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { usePageTracking } from "@/hooks/usePageTracking";

const clientNav = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/flights", icon: Plane, label: "Flights" },
  { to: "/schedule", icon: Calendar, label: "Schedule" },
  { to: "/qna", icon: MessageCircle, label: "Q&A" },
  { to: "/info", icon: BookOpen, label: "Info" },
];

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/flights": "Flights",
  "/schedule": "Schedule",
  "/qna": "Q&A",
  "/info": "Trip Info",
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();

  // Track page views for every protected route
  usePageTracking();

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[240px] bg-sidebar border-r border-sidebar-border fixed inset-y-0 z-30">
        <div className="px-5 pt-6 pb-5">
          <h2 className="font-display text-lg font-bold text-sidebar-primary-foreground tracking-tight">
            Lijiang 2026
          </h2>
          <p className="text-[11px] text-sidebar-foreground/40 mt-0.5">Amanotes Company Trip</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-3 flex flex-col gap-0.5">
          {clientNav.map((item) => {
            const active = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150",
                  active
                    ? "bg-sidebar-primary/15 text-sidebar-primary"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
              >
                <item.icon className={cn("h-[18px] w-[18px]", active && "text-sidebar-primary")} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            {user?.user_metadata?.avatar_url ? (
              <img src={user.user_metadata.avatar_url} alt="" className="h-8 w-8 rounded-full ring-2 ring-sidebar-border" />
            ) : (
              <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center text-xs font-bold text-sidebar-foreground">
                {(user?.email?.[0] || "U").toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">
                {user?.user_metadata?.full_name || user?.email}
              </p>
            </div>
            <button onClick={signOut} className="text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors" title="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-[240px] bg-sidebar z-50 md:hidden shadow-2xl">
            <div className="flex items-center justify-between p-4">
              <h2 className="font-display text-lg font-bold text-sidebar-primary-foreground">Lijiang 2026</h2>
              <button onClick={() => setMobileOpen(false)} className="text-sidebar-foreground/60 hover:text-sidebar-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="px-3 flex flex-col gap-0.5">
              {clientNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all",
                      isActive ? "bg-sidebar-primary/15 text-sidebar-primary" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )
                  }
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 md:ml-[240px] flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-b border-border px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-semibold text-foreground hidden sm:block">
              {PAGE_TITLES[location.pathname] || "Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Search className="h-4 w-4" />
            </button>
            <button className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Bell className="h-4 w-4" />
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>

        {/* Bottom nav (mobile) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-card/90 backdrop-blur-xl border-t border-border flex items-center justify-around py-2">
          {clientNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn("flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-xs transition-colors", isActive ? "text-primary" : "text-muted-foreground")
              }
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
