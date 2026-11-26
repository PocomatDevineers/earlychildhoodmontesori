import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { AuthProvider } from "@/lib/auth/AuthProvider";

import { AppLayout } from "@/components/layout/AppLayout";
import { LoadingPage } from "./components/Common/LoadingSpinner";
import { GuestOnly, RedirectIfAuthenticated, RequireAuth, RequirePasswordResetStep } from "./lib/auth/Guards";
import { ErrorBoundary } from "./components/Common/ErrorBoundry";

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPasswordPage"));
const VerifyOtpPage = lazy(() => import("@/features/auth/pages/VerifyOtpPage"));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/ResetPasswordPage"));
const OverviewPage = lazy(() => import("@/features/overview/pages/OverviewPage"));
const AdmissionsPage = lazy(() => import("@/features/adimission/pages/AdimissionPage"));
const StaffPage = lazy(() => import("@/features/staff/page/StaffPage"));
const ReviewsPage = lazy(() => import("@/features/review/page/ReviewPage"));
const ProgramsPage = lazy(() => import("@/features/program/page/ProgramPage"));
const GalleryPage = lazy(() => import("@/features/gallery/page/GalleryPage"));
const EventsPage = lazy(() => import("@/features/event/page/EventPage"));
const BlogPage = lazy(() => import("@/features/blog/page/BlogPage"));
const SettingsPage = lazy(() => import("@/features/settings/page/SettingPage"));
const NotFoundPage = lazy(() => import("@/features/errors/NotFoundPage"));

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={<LoadingPage />}>{children}</Suspense>;
}

const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/admin" replace /> },
  {
    path: "/login",
    element: (
      <Lazy>
        <RedirectIfAuthenticated>
          <LoginPage />
        </RedirectIfAuthenticated>
      </Lazy>
    ),
  },
  {
    path: "/forgot-password",
    element: (
     <Lazy>
      <GuestOnly>
        <ForgotPasswordPage />
      </GuestOnly>
    </Lazy>
    ),
  },
  {
    path: "/verify-otp",
    element: (
       <RequirePasswordResetStep step="verify-otp">
        <VerifyOtpPage />
      </RequirePasswordResetStep>
    ),
  },
  {
    path: "/reset-password",
    element: (
     <Lazy>
      <RequirePasswordResetStep step="reset-password">
        <ResetPasswordPage />
      </RequirePasswordResetStep>
    </Lazy>
    ),
  },
  {
    path: "/admin",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Lazy><OverviewPage /></Lazy> },
      { path: "admissions", element: <Lazy><AdmissionsPage /></Lazy> },
      { path: "staff", element: <Lazy><StaffPage /></Lazy> },
      { path: "reviews", element: <Lazy><ReviewsPage /></Lazy> },
      { path: "programs", element: <Lazy><ProgramsPage /></Lazy> },
      { path: "gallery", element: <Lazy><GalleryPage /></Lazy> },
      { path: "events", element: <Lazy><EventsPage /></Lazy> },
      { path: "blog", element: <Lazy><BlogPage /></Lazy> },
      { path: "settings", element: <Lazy><SettingsPage /></Lazy> },
    ],
  },
  {
    path: "*",
    element: (
      <Lazy>
        <NotFoundPage />
      </Lazy>
    ),
  },
]);

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ErrorBoundary>
  );
}