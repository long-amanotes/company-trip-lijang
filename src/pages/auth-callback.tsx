import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabaseClient } from "@/utility/supabase-client";

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const code = useMemo(() => new URLSearchParams(window.location.search).get("code"), []);

  useEffect(() => {
    const run = async () => {
      if (!code) {
        setStatus("error");
        setErrorMessage("Missing authorization code from Auth0 callback.");
        return;
      }

      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !anonKey) {
          throw new Error("Supabase env is missing. Please configure .env.");
        }

        const response = await fetch(`${supabaseUrl}/functions/v1/auth0-callback`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`
          },
          body: JSON.stringify({
            code,
            redirect_uri: `${window.location.origin}/auth/callback`
          })
        });

        if (!response.ok) {
          const errorPayload = await response.json().catch(() => null);
          throw new Error(errorPayload?.error || "Auth callback function failed.");
        }

        const payload = await response.json();

        const session = payload.session || payload;
        if (session?.access_token && session?.refresh_token) {
          const { error } = await supabaseClient.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token
          });

          if (error) {
            throw error;
          }
        } else {
          throw new Error("No Supabase session returned from auth0-callback function.");
        }

        setStatus("success");
        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 800);
      } catch (error) {
        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Unexpected callback error.");
      }
    };

    void run();
  }, [code, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Auth0 Callback</CardTitle>
          <CardDescription>Đang exchange auth code để tạo Supabase session.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "loading" && <p className="text-sm text-slate-600">Processing authentication...</p>}
          {status === "success" && <p className="text-sm text-emerald-700">Authenticated. Redirecting to dashboard...</p>}
          {status === "error" && (
            <>
              <p className="text-sm text-rose-700">{errorMessage}</p>
              <Button onClick={() => navigate("/", { replace: true })}>Back to landing page</Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
