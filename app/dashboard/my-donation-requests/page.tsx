import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const instant = false;

export const metadata: Metadata = {
  title: "My Donation Requests",
};

export default function MyDonationRequestsPage() {
  return (
    <DashboardPlaceholder
      icon={ClipboardList}
      eyebrow="Donor tools"
      title="Every request and donation, in one place"
      description="This page will collect the requests you create and the donations you claim, so you can follow each one from pending to completed."
      highlights={[
        "Track requests you created across every status",
        "Follow donations you have claimed as a donor",
        "See what needs attention next at a glance",
        "Open full details for any request",
      ]}
      note="Requests stay easy to follow: pending, in progress, done and canceled are always shown clearly, never by colour alone."
      backHref="/dashboard"
    />
  );
}
