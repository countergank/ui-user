import { createBrowserRouter } from "react-router-dom";

import { RouteErrorBoundary } from "@/components/error/route-error-boundary";
import { RequireAuth } from "@/features/authorization/components/require-auth";
import { ConsolePlaceholder } from "@/features/console/console-placeholder";
import { DashboardLayout } from "@/features/console/dashboard-layout";
import { ForbiddenPage } from "@/features/console/forbidden-page";
import { RequireSection } from "@/features/console/require-section";
import { PublicLayout } from "@/public-layout";

const consoleRoute = {
  element: (
    <RequireAuth>
      <DashboardLayout />
    </RequireAuth>
  ),
  errorElement: <RouteErrorBoundary />,
};

export const router = createBrowserRouter([
  {
    path: "/",
    Component: PublicLayout,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, lazy: () => import("./landing-route") },
      { path: "about", lazy: () => import("./about-route") },
    ],
  },
  {
    path: "/login",
    lazy: () => import("./login-route"),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/forgot-password",
    lazy: () => import("./forgot-password-route"),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/reset-password",
    lazy: () => import("./reset-password-route"),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/confirm-email",
    lazy: () => import("./confirm-email-route"),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/revert-email-change",
    lazy: () => import("./revert-email-change-route"),
    errorElement: <RouteErrorBoundary />,
  },
  {
    ...consoleRoute,
    path: "/app",
    children: [
      { index: true, Component: ConsolePlaceholder },
      { path: "users", lazy: () => import("./users-route") },
      { path: "users/new", lazy: () => import("./users-create-route") },
      { path: "users/:id/edit", lazy: () => import("./users-edit-route") },
      { path: "users/:id", lazy: () => import("./users-detail-route") },
      { path: "roles", lazy: () => import("./roles-route") },
      { path: "sessions", lazy: () => import("./sessions-route") },
      { path: "audit", lazy: () => import("./audit-logs-route") },
      { path: "settings/email-templates", lazy: () => import("./email-templates-route") },
      {
        path: "*",
        element: (
          <RequireSection>
            <ConsolePlaceholder />
          </RequireSection>
        ),
      },
    ],
  },
  {
    ...consoleRoute,
    path: "/forbidden",
    children: [{ index: true, Component: ForbiddenPage }],
  },
  {
    ...consoleRoute,
    path: "/profile",
    children: [{ index: true, lazy: () => import("./profile-route") }],
  },
]);
