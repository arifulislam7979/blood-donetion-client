import type { DashboardRole } from "@/lib/dashboard-user";

type DashboardRouteRule = {
  /** Route path. Subroutes (`path/...`) inherit the same policy. */
  path: string;
  roles: readonly DashboardRole[];
};

const ALL_ROLES: readonly DashboardRole[] = ["donor", "volunteer", "admin"];
const OPERATIONS_ROLES: readonly DashboardRole[] = ["volunteer", "admin"];
const DONOR_ROLES: readonly DashboardRole[] = ["donor"];
const ADMIN_ROLES: readonly DashboardRole[] = ["admin"];

/**
 * Single source of truth for dashboard route access.
 *
 * - Donors can use the overview, profile, their own requests, creation, and
 *   the funding shortcut.
 * - Volunteers can use the overview, profile, all requests (status updates
 *   only are enforced by the request UI and API), creation, and funding.
 * - Admins have full access and are handled before these rules.
 */
const DASHBOARD_ROUTE_RULES: readonly DashboardRouteRule[] = [
  { path: "/dashboard/profile", roles: ALL_ROLES },
  { path: "/dashboard/my-donation-requests", roles: DONOR_ROLES },
  { path: "/dashboard/create-donation-request", roles: ALL_ROLES },
  { path: "/dashboard/all-blood-donation-request", roles: OPERATIONS_ROLES },
  { path: "/dashboard/all-users", roles: ADMIN_ROLES },
  { path: "/dashboard/funding", roles: ALL_ROLES },
];

export function normalizeDashboardPath(pathname: string): string {
  const [withoutQuery = ""] = pathname.split(/[?#]/);
  const trimmed = withoutQuery.trim();

  if (!trimmed || trimmed === "/") return "/";
  return trimmed.length > 1 && trimmed.endsWith("/")
    ? trimmed.slice(0, -1)
    : trimmed;
}

export function canRoleAccessDashboardPath(
  pathname: string,
  role: DashboardRole,
): boolean {
  const path = normalizeDashboardPath(pathname);

  // Admins have full access to every dashboard route.
  if (role === "admin") return true;

  // The overview is the shared landing page and always allowed.
  if (path === "/dashboard") return true;

  const rule = DASHBOARD_ROUTE_RULES.find(
    (candidate) =>
      path === candidate.path || path.startsWith(`${candidate.path}/`),
  );

  // Unknown dashboard paths fall through to Next.js's not-found handling.
  if (!rule) return true;

  return rule.roles.includes(role);
}
