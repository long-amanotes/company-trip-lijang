import { createContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@shared/supabase";
import type { User, Session } from "@supabase/supabase-js";
import { AUTH0 } from "@shared/utils/constants";

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: () => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = () => {
    const redirectUri = `${window.location.origin}/auth/callback`;
    const auth0Url =
      `https://${AUTH0.domain}/authorize?` +
      `response_type=code&` +
      `client_id=${AUTH0.clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=openid profile email&` +
      `connection=google-oauth2`;
    window.location.href = auth0Url;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    const returnTo = encodeURIComponent(window.location.origin);
    window.location.href = `https://${AUTH0.domain}/v2/logout?client_id=${AUTH0.clientId}&returnTo=${returnTo}`;
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
