import type { Metadata } from "next";
import { ProfileSummary } from "@/components/dashboard/profile-summary";

export const instant = false;

export const metadata: Metadata = {
  title: "Profile",
};

export default function DashboardProfilePage() {
  return <ProfileSummary />;
}
