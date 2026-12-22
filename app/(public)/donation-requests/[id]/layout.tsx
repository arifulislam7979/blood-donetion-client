import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Donation Request Details",
  description:
    "Review the details of a blood donation request and confirm your donation securely on BloodBridge.",
  noIndex: true,
});

export default function DonationRequestDetailsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
