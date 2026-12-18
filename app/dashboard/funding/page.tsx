import type { Metadata } from "next";
import { HandCoins } from "lucide-react";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const instant = false;

export const metadata: Metadata = {
  title: "Funding",
};

export default function DashboardFundingPage() {
  return (
    <DashboardPlaceholder
      icon={HandCoins}
      eyebrow="Community fund"
      title="A clear view of the BloodBridge fund"
      description="Once funding is connected, this page will bring contribution totals, recent supporters and secure checkout into one transparent place."
      highlights={[
        "Follow paid contributions and the people behind them",
        "Contribute with preset or custom amounts in BDT",
        "See how the shared fund supports the network",
        "Review your own contribution history",
      ]}
      note="Transparency builds trust. Every figure on this page will come from verified, paid contributions only — never pending checkouts."
    />
  );
}
