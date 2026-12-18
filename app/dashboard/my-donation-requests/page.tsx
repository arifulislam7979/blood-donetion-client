import type { Metadata } from "next";
import { MyDonationRequests } from "@/components/dashboard/my-donation-requests";

export const instant = false;

export const metadata: Metadata = {
  title: "My Donation Requests",
};

export default function MyDonationRequestsPage() {
  return <MyDonationRequests />;
}
