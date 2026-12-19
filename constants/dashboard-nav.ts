import type { LucideIcon } from "lucide-react";
import {
  ClipboardList,
  Droplets,
  FilePlus2,
  HandCoins,
  LayoutDashboard,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { DashboardRole } from "@/lib/dashboard-user";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
  roles: readonly DashboardRole[];
};

export type DashboardNavGroup = {
  id: string;
  label: string;
  roles: readonly DashboardRole[];
  items: readonly DashboardNavItem[];
};

const ALL_ROLES = ["donor", "volunteer", "admin"] as const satisfies readonly DashboardRole[];
const OPERATIONS_ROLES = ["volunteer", "admin"] as const satisfies readonly DashboardRole[];
const ADMIN_ROLES = ["admin"] as const satisfies readonly DashboardRole[];
const DONOR_ROLES = ["donor"] as const satisfies readonly DashboardRole[];

export const DASHBOARD_NAV_GROUPS: readonly DashboardNavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    roles: ALL_ROLES,
    items: [
      {
        href: "/dashboard",
        label: "Overview",
        icon: LayoutDashboard,
        description:
          "A clear view of your BloodBridge activity and what needs attention next.",
        roles: ALL_ROLES,
      },
      {
        href: "/dashboard/profile",
        label: "Profile",
        icon: UserRound,
        description:
          "Keep your contact and donor details accurate so coordination stays quick.",
        roles: ALL_ROLES,
      },
      {
        href: "/dashboard/funding",
        label: "Funding",
        icon: HandCoins,
        description:
          "Support the BloodBridge fund and follow how contributions power the network.",
        roles: ALL_ROLES,
      },
    ],
  },
  {
    id: "donor-tools",
    label: "Donor tools",
    roles: DONOR_ROLES,
    items: [
      {
        href: "/dashboard/my-donation-requests",
        label: "My Donation Requests",
        icon: ClipboardList,
        description:
          "Track requests you have created and donations you have claimed in one place.",
        roles: DONOR_ROLES,
      },
      {
        href: "/dashboard/create-donation-request",
        label: "Create Donation Request",
        icon: FilePlus2,
        description:
          "Share the details hospitals and donors need to respond quickly.",
        roles: DONOR_ROLES,
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    roles: OPERATIONS_ROLES,
    items: [
      {
        href: "/dashboard/all-blood-donation-request",
        label: "All Blood Donation Request",
        icon: Droplets,
        description:
          "Review every request, prioritise urgent needs, and keep statuses moving.",
        roles: OPERATIONS_ROLES,
      },
      {
        href: "/dashboard/create-donation-request",
        label: "Create Donation Request",
        icon: FilePlus2,
        description:
          "Share the details hospitals and donors need to respond quickly.",
        roles: OPERATIONS_ROLES,
      },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    roles: ADMIN_ROLES,
    items: [
      {
        href: "/dashboard/all-users",
        label: "All Users",
        icon: UsersRound,
        description:
          "Manage roles and account access across the BloodBridge network.",
        roles: ADMIN_ROLES,
      },
    ],
  },
];

function roleCanAccess(
  allowedRoles: readonly DashboardRole[],
  role: DashboardRole,
): boolean {
  return allowedRoles.includes(role);
}

export function getDashboardNavGroups(
  role: DashboardRole,
): DashboardNavGroup[] {
  return DASHBOARD_NAV_GROUPS.filter((group) =>
    roleCanAccess(group.roles, role),
  )
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => roleCanAccess(item.roles, role)),
    }))
    .filter((group) => group.items.length > 0);
}

export function isDashboardNavItemActive(
  pathname: string,
  href: string,
): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function findDashboardNavItem(
  pathname: string,
): DashboardNavItem | null {
  for (const group of DASHBOARD_NAV_GROUPS) {
    for (const item of group.items) {
      if (isDashboardNavItemActive(pathname, item.href)) return item;
    }
  }

  return null;
}
