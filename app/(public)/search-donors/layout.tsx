import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Search Blood Donors",
  description:
    "Search active blood donors across Bangladesh by blood group, district, and upazila. Filter donor profiles on BloodBridge and reach the right match faster.",
  path: "/search-donors",
});

export default function SearchDonorsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
