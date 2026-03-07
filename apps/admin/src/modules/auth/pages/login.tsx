import { useAuth } from "@/modules/auth/hooks/use-auth";
import { Navigate } from "react-router-dom";

const Login = () => {
  const { user, loading, signIn } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (user) return <Navigate to="/tracker" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="rounded-xl border bg-card p-10 max-w-sm w-full text-center space-y-6 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Lijiang 2026 — Organizer Access</p>
        </div>
        <button
          onClick={signIn}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-opacity"
        >
          Sign in with Google
        </button>
        <p className="text-xs text-muted-foreground">Admin role required. Contact IT if access is denied.</p>
      </div>
    </div>
  );
};

export default Login;
