import type { Metadata } from "next";
import { FilePlus2 } from "lucide-react";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const instant = false;

export const metadata: Metadata = {
  title: "Create Donation Request",
};

export default function CreateDonationRequestPage() {
  return (
    <DashboardPlaceholder
      icon={FilePlus2}
      eyebrow="Donor tools"
      title="Start a blood donation request"
      description="When the request form is connected, you'll be able to share the patient's blood group, hospital, location and timing in one guided flow."
      highlights={[
        "Choose the required blood group and units",
        "Pick district and upazila from the location list",
        "Add hospital, contact and needed-by details",
        "Review before publishing to donors",
      ]}
      note="A clear request helps donors respond faster. Required details are kept simple and every field has a plain-language label."
    />
  );
}
