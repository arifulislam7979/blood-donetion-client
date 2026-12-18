import type { Metadata } from "next";
import { AllDonationRequests } from "@/components/dashboard/all-donation-requests";

export const instant = false;

export const metadata: Metadata = {
  title: "All Blood Donation Request",
};

export default function AllBloodDonationRequestPage() {
  return <AllDonationRequests />;
}
