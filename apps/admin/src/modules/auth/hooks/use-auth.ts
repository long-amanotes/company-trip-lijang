import { useContext } from "react";
import { AuthContext } from "@/providers/auth-provider";
import type { AuthContextType } from "@/providers/auth-provider";

export type { AuthContextType };

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
