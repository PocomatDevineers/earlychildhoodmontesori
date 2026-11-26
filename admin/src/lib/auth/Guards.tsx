import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { LoadingPage } from "@/components/Common/LoadingSpinner";

type PasswordResetStep = "verify-otp" | "reset-password";

type LocationState = {
  from?: {
    pathname?: string;
  };
  email?: string;
  resetToken?: string;
};

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingPage />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}


export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingPage />;

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}

export function RequirePasswordResetStep({
  children,
  step,
}: {
  children: ReactNode;
  step: PasswordResetStep;
}) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  const state = location.state as LocationState | null;

  if (isLoading) return <LoadingPage />;

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  if (step === "verify-otp" && !state?.email) {
    return <Navigate to="/forgot-password" replace />;
  }

  if (
    step === "reset-password" &&
    (!state?.email || !state?.resetToken)
  ) {
    return <Navigate to="/forgot-password" replace />;
  }

  return <>{children}</>;
}


export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/admin";

  if (isLoading) return <LoadingPage />;
  if (user) return <Navigate to={from} replace />;
  return <>{children}</>;
}