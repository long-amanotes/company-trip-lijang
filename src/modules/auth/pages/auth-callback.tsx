import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) {
      setError("No authorization code received");
      return;
    }

    const exchangeCode = async () => {
      try {
        const redirectUri = `${window.location.origin}/auth/callback`;

        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth0-callback`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
            body: JSON.stringify({ code, redirect_uri: redirectUri }),
          }
        );

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Authentication failed");
        }

        const { token_hash } = await res.json();

        // Verify the OTP to get a session
        const { error: verifyError } = await supabase.auth.verifyOtp({
          token_hash,
          type: "magiclink",
        });

        if (verifyError) {
          throw new Error(verifyError.message);
        }

        navigate("/", { replace: true });
      } catch (err: any) {
        console.error("Auth callback error:", err);
        setError(err.message);
      }
    };

    exchangeCode();
  }, [searchParams, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="glass-card p-8 max-w-sm w-full text-center space-y-4">
          <h2 className="text-xl font-display font-bold text-destructive">Sign-in Failed</h2>
          <p className="text-sm text-muted-foreground">{error}</p>
          <a href="/login" className="inline-block px-6 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">
            Try Again
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-3">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
        <p className="text-muted-foreground text-sm">Signing you in...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
