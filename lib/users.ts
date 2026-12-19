import type { AccountStatus, DashboardRole } from "./dashboard-user";
import type { PaginationMeta } from "./pagination";

export const ACCOUNT_STATUS_FILTERS = ["all", "active", "blocked"] as const;
export type AccountStatusFilter = (typeof ACCOUNT_STATUS_FILTERS)[number];

export const ACCOUNT_STATUS_FILTER_LABELS: Record<AccountStatusFilter, string> =
  {
    all: "All statuses",
    active: "Active",
    blocked: "Blocked",
  };

export const ADMIN_USER_ACTIONS = [
  "block",
  "unblock",
  "make-volunteer",
  "make-admin",
] as const;

export type AdminUserAction = (typeof ADMIN_USER_ACTIONS)[number];

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  avatar: string | null;
  bloodGroup: string | null;
  district: string | null;
  upazila: string | null;
  role: DashboardRole;
  status: AccountStatus;
};

export type AdminUserListResponse = {
  users: AdminUser[];
  pagination: PaginationMeta;
};

export function isAccountStatusFilter(
  value: unknown,
): value is AccountStatusFilter {
  return (
    typeof value === "string" &&
    (ACCOUNT_STATUS_FILTERS as readonly string[]).includes(value)
  );
}

export function isAdminUserAction(value: unknown): value is AdminUserAction {
  return (
    typeof value === "string" &&
    (ADMIN_USER_ACTIONS as readonly string[]).includes(value)
  );
}
