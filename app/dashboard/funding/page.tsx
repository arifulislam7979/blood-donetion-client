import type { Metadata } from "next";
import { DashboardFundingRedirect } from "@/components/dashboard/dashboard-funding-redirect";

export const instant = false;

export const metadata: Metadata = {
  title: "Funding",
};

export default function DashboardFundingPage() {
  return <DashboardFundingRedirect />;
}
