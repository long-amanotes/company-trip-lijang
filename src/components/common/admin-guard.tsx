import { useGetIdentity } from "@refinedev/core";
import { Navigate } from "react-router";

import { LoadingScreen } from "@/components/common/loading-screen";
import type { AppIdentity } from "@/types/app";

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { data: identity, isLoading } = useGetIdentity<AppIdentity>();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!identity) {
    return <Navigate to="/" replace />;
  }

  if (identity.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
