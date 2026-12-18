import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const instant = false;

export const metadata: Metadata = {
  title: "Overview",
};

export default function DashboardPage() {
  return <DashboardOverview />;
}
