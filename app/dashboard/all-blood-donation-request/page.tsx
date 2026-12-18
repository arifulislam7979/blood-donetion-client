import type { Metadata } from "next";
import { Droplets } from "lucide-react";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const instant = false;

export const metadata: Metadata = {
  title: "All Blood Donation Request",
};

export default function AllBloodDonationRequestPage() {
  return (
    <DashboardPlaceholder
      icon={Droplets}
      eyebrow="Request desk"
      title="Coordinate every blood donation request"
      description="This workbench will give volunteers and admins one place to review all requests, prioritise urgent needs and keep every status moving."
      highlights={[
        "Filter requests by status, blood group and location",
        "Spot urgent and in-progress requests quickly",
        "Resolve in-progress donations as done or canceled",
        "Open full request details in one click",
      ]}
      note="Volunteers focus on moving in-progress donations to a clear outcome. Admins also get oversight of pending requests and users."
    />
  );
}
