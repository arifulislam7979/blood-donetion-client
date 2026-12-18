import type { Metadata } from "next";
import { CreateDonationRequestForm } from "@/components/dashboard/create-donation-request-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Create Donation Request",
};

export default function CreateDonationRequestPage() {
  return <CreateDonationRequestForm />;
}
