import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { writeSessionStartedAt } from "@/utility/auth-session-policy";
import { supabaseClient } from "@/utility/supabase-client";

type CallbackErrorPayload = {
  error?: string;
  stage?: string;
  hint?: string;
  details?: Record<string, unknown>;
};

function buildErrorMessage(status: number, payload: CallbackErrorPayload | null) {
  const parts = [
    payload?.stage ? `[${payload.stage}]` : null,
    payload?.error ?? `Auth callback function failed (${status}).`,
    payload?.hint ?? null
  ].filter(Boolean);

  return parts.join(" ");
}

function formatDebugValue(value: unknown) {
  if (value === null) {
    return "null";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  return String(value);
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorPayload, setErrorPayload] = useState<CallbackErrorPayload | null>(null);

  const searchParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const code = useMemo(() => searchParams.get("code"), [searchParams]);
  const auth0Error = useMemo(() => searchParams.get("error"), [searchParams]);
  const auth0ErrorDescription = useMemo(() => searchParams.get("error_description"), [searchParams]);
  const callbackStateKey = useMemo(() => (code ? `auth0-callback:${code}` : null), [code]);

  useEffect(() => {
    const run = async () => {
      if (auth0Error) {
        const payload = {
          error: auth0ErrorDescription ? `${auth0Error}: ${auth0ErrorDescription}` : auth0Error,
          stage: "auth0-authorize",
          hint: "Check Auth0 application settings, Allowed Callback URLs, and the Google social connection."
        };

        setErrorPayload(payload);
        setStatus("error");
        setErrorMessage(buildErrorMessage(400, payload));
        return;
      }

      if (!code) {
        setErrorPayload(null);
        setStatus("error");
        setErrorMessage("Missing authorization code from Auth0 callback.");
        return;
      }

      if (callbackStateKey) {
        const existingState = sessionStorage.getItem(callbackStateKey);
        if (existingState === "done") {
          navigate("/dashboard", { replace: true });
          return;
        }
        if (existingState === "in-flight") {
          return;
        }
        sessionStorage.setItem(callbackStateKey, "in-flight");
      }

      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID;

        if (!supabaseUrl || !anonKey) {
          throw new Error("Supabase env is missing. Please configure .env.");
        }

        setErrorPayload(null);

        const response = await fetch(`${supabaseUrl}/functions/v1/auth0-callback`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`
          },
          body: JSON.stringify({
            code,
            redirect_uri: `${window.location.origin}/auth/callback`,
            client_id: auth0ClientId
          })
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as CallbackErrorPayload | null;
          setErrorPayload(payload);
          throw new Error(buildErrorMessage(response.status, payload));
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

          writeSessionStartedAt(Date.now());
        } else {
          throw new Error("No Supabase session returned from auth0-callback function.");
        }

        setStatus("success");
        if (callbackStateKey) {
          sessionStorage.setItem(callbackStateKey, "done");
        }
        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 800);
      } catch (error) {
        if (callbackStateKey) {
          sessionStorage.removeItem(callbackStateKey);
        }
        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Unexpected callback error.");
      }
    };

    void run();
  }, [auth0Error, auth0ErrorDescription, callbackStateKey, code, navigate]);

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
              {errorPayload?.stage && (
                <p className="text-xs text-slate-500">
                  Failure stage: <span className="font-medium text-slate-700">{errorPayload.stage}</span>
                </p>
              )}
              {errorPayload?.details && Object.keys(errorPayload.details).length > 0 && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Debug details</p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600">
                    {Object.entries(errorPayload.details).map(([key, value]) => (
                      <li key={key}>
                        <span className="font-medium text-slate-700">{key}:</span> {formatDebugValue(value)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Button onClick={() => navigate("/", { replace: true })}>Back to landing page</Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
