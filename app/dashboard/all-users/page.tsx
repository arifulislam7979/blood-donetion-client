import type { Metadata } from "next";
import { UsersRound } from "lucide-react";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const instant = false;

export const metadata: Metadata = {
  title: "All Users",
};

export default function AllUsersPage() {
  return (
    <DashboardPlaceholder
      icon={UsersRound}
      eyebrow="Administration"
      title="Manage the people behind the network"
      description="Once the user directory is connected, admins will be able to search accounts, review roles and keep access to BloodBridge safe."
      highlights={[
        "Search users by name, email or phone",
        "Review roles and account status at a glance",
        "Promote donors to volunteers with care",
        "Block or restore accounts when needed",
      ]}
      note="Admin actions are intentionally guarded: no one can change their own role or status, and the last active admin always stays protected."
    />
  );
}
