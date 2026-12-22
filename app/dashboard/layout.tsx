import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// The shell intentionally waits for the client session before rendering its
// children, so this auth-gated segment opts out of instant-navigation checks.
export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s · BloodBridge",
  },
  description:
    "Manage donation requests, donor profiles, and community funding from your private BloodBridge workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
