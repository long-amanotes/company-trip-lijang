import { useAuth } from "@/modules/auth/hooks/use-auth";
import { Navigate } from "react-router-dom";
import { CountdownTimer } from "@/modules/dashboard/components/countdown-timer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useState } from "react";

const Login = () => {
  const { user, loading, signIn } = useAuth();
  const [devLoading, setDevLoading] = useState(false);

  const devSignIn = async (role: "admin" | "user") => {
    setDevLoading(true);
    try {
      const email = role === "admin" ? "admin@dev.local" : "user@dev.local";
      const password = "devpassword123";

      // Try sign in first
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

      if (signInError) {
        // If user doesn't exist, sign up
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: role === "admin" ? "Dev Admin" : "Dev User" } },
        });
        if (signUpError) throw signUpError;

        // Sign in after signup
        const { error: retryError } = await supabase.auth.signInWithPassword({ email, password });
        if (retryError) throw retryError;
      }

      // If admin role, we need the role to exist (handled by DB trigger for 'user' role, admin must be manually added)
      if (role === "admin") {
        toast.info("Signed in as dev admin");
      } else {
        toast.info("Signed in as dev user");
      }
    } catch (e: any) {
      toast.error(e.message || "Dev sign-in failed");
    } finally {
      setDevLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (user) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 gap-8">
      {/* Countdown section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground">✈️ Lijiang 2026</h1>
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground font-body">
          April 14 – 18, 2026 · Lijiang, China
        </p>
        <CountdownTimer />
      </div>

      {/* Sign-in card */}
      <div className="glass-card p-8 sm:p-10 max-w-sm w-full text-center space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-display font-bold text-foreground">Welcome</h2>
          <p className="text-sm text-muted-foreground">Sign in to access your trip details</p>
        </div>

        <button
          onClick={signIn}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Sign in with Google
        </button>

        {/* Quick login buttons */}
        <div className="space-y-2 pt-2 border-t border-border">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Quick Access</p>
          <div className="flex gap-2">
            <button
              onClick={() => devSignIn("admin")}
              disabled={devLoading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-bold hover:bg-amber-500/20 transition-colors disabled:opacity-50"
            >
              🔑 Admin Login
            </button>
            <button
              onClick={() => devSignIn("user")}
              disabled={devLoading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold hover:bg-blue-500/20 transition-colors disabled:opacity-50"
            >
              👤 User Login
            </button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Restricted to Amanotes employees
        </p>
      </div>
    </div>
  );
};

export default Login;
