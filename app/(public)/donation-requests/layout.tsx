import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Donation Requests",
  description:
    "Browse pending blood donation requests from hospitals and families across Bangladesh. View request details and claim a request on BloodBridge.",
  path: "/donation-requests",
});

export default function DonationRequestsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
