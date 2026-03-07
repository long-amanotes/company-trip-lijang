import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Home, Plane, Calendar, MessageCircle, BookOpen, Menu, X, Megaphone, FileText, LogOut, Grid3X3, Bell, Search, HelpCircle } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useUserRole } from "@/hooks/useUserRole";

const clientNav = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/flights", icon: Plane, label: "Flights" },
  { to: "/schedule", icon: Calendar, label: "Schedule" },
  { to: "/qna", icon: MessageCircle, label: "Q&A" },
  { to: "/info", icon: BookOpen, label: "Info" },
];

const adminNav = [
  { to: "/admin/flights", icon: Plane, label: "Flights" },
  { to: "/admin/schedule", icon: Calendar, label: "Schedule" },
  { to: "/admin/content", icon: FileText, label: "Content" },
  { to: "/admin/announcements", icon: Megaphone, label: "Announcements" },
  { to: "/admin/seat-layouts", icon: Grid3X3, label: "Seat Layouts" },
  { to: "/admin/qna", icon: HelpCircle, label: "Q&A" },
];

function NavSection({ label, items, onClose }: { label: string; items: typeof clientNav; onClose?: () => void }) {
  const location = useLocation();
  return (
    <div className="px-3 mb-1">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-sidebar-foreground/40 mb-2 px-3">{label}</p>
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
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
    </div>
  );
}

function getPageTitle(pathname: string) {
  const map: Record<string, string> = {
    "/": "Dashboard",
    "/flights": "Flights",
    "/schedule": "Schedule",
    "/qna": "Q&A",
    "/info": "Trip Info",
    "/admin/flights": "Manage Flights",
    "/admin/schedule": "Manage Schedule",
    "/admin/content": "Manage Content",
    "/admin/announcements": "Announcements",
    "/admin/seat-layouts": "Seat Layouts",
    "/admin/qna": "Q&A Moderation",
  };
  return map[pathname] || "Dashboard";
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { isAdmin } = useUserRole();
  const location = useLocation();

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[240px] bg-sidebar border-r border-sidebar-border fixed inset-y-0 z-30">
        <div className="px-5 pt-6 pb-5">
          <h2 className="font-display text-lg font-bold text-sidebar-primary-foreground tracking-tight">
            ✈️ Lijiang 2026
          </h2>
          <p className="text-[11px] text-sidebar-foreground/40 mt-0.5">Amanotes Company Trip</p>
        </div>

        <div className="flex-1 overflow-y-auto py-2 space-y-4">
          <NavSection label="Main" items={clientNav} />
          {isAdmin && <NavSection label="Admin" items={adminNav} />}
        </div>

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
              {isAdmin && <p className="text-[10px] text-sidebar-primary font-bold">ADMIN</p>}
            </div>
            <button onClick={signOut} className="text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors" title="Sign out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 w-[240px] bg-sidebar z-50 md:hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-4">
                <h2 className="font-display text-lg font-bold text-sidebar-primary-foreground">
                  ✈️ Lijiang 2026
                </h2>
                <button onClick={() => setMobileOpen(false)} className="text-sidebar-foreground/60 hover:text-sidebar-foreground">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-4">
                <NavSection label="Main" items={clientNav} onClose={() => setMobileOpen(false)} />
                {isAdmin && <NavSection label="Admin" items={adminNav} onClose={() => setMobileOpen(false)} />}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 md:ml-[240px] flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-b border-border px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-semibold text-foreground hidden sm:block">
              {getPageTitle(location.pathname)}
            </h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Search className="h-4 w-4" />
            </button>
            <button className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <motion.div
            key={location?.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>

        {/* Bottom nav (mobile) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-card/90 backdrop-blur-xl border-t border-border flex items-center justify-around py-2">
          {clientNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-xs transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )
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
