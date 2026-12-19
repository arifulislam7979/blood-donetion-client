import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Funding",
};

export default function DashboardFundingPage() {
  redirect("/funding");
}
