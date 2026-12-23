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
import { canRoleAccessDashboardPath } from "@/lib/dashboard-access";
import type { DashboardRole } from "@/lib/dashboard-user";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

export type DashboardNavGroup = {
  id: string;
  label: string;
  items: readonly DashboardNavItem[];
};

export const DASHBOARD_NAV_GROUPS: readonly DashboardNavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      {
        href: "/dashboard",
        label: "Overview",
        icon: LayoutDashboard,
        description:
          "A clear view of your BloodBridge activity and what needs attention next.",
      },
      {
        href: "/dashboard/profile",
        label: "Profile",
        icon: UserRound,
        description:
          "Keep your contact and donor details accurate so coordination stays quick.",
      },
      {
        href: "/dashboard/funding",
        label: "Funding",
        icon: HandCoins,
        description:
          "Support the BloodBridge fund and follow how contributions power the network.",
      },
    ],
  },
  {
    id: "requests",
    label: "Donation requests",
    items: [
      {
        href: "/dashboard/my-donation-requests",
        label: "My Donation Requests",
        icon: ClipboardList,
        description:
          "Track requests you have created and donations you have claimed in one place.",
      },
      {
        href: "/dashboard/all-blood-donation-request",
        label: "All Blood Donation Request",
        icon: Droplets,
        description:
          "Review every request, prioritise urgent needs, and keep statuses moving.",
      },
      {
        href: "/dashboard/create-donation-request",
        label: "Create Donation Request",
        icon: FilePlus2,
        description:
          "Share the details hospitals and donors need to respond quickly.",
      },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      {
        href: "/dashboard/all-users",
        label: "All Users",
        icon: UsersRound,
        description:
          "Manage roles and account access across the BloodBridge network.",
      },
    ],
  },
];

/**
 * Links are filtered through the same role policy that guards dashboard
 * routes, so the sidebar can never advertise a page the role cannot open.
 */
export function getDashboardNavGroups(
  role: DashboardRole,
): DashboardNavGroup[] {
  return DASHBOARD_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      canRoleAccessDashboardPath(item.href, role),
    ),
  })).filter((group) => group.items.length > 0);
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
