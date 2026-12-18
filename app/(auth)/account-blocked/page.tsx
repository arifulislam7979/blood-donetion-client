import type { Metadata } from "next";
import { AccountBlockedScreen } from "@/components/dashboard/account-blocked-screen";

export const instant = false;

export const metadata: Metadata = {
  title: "Account blocked · BloodBridge",
  description: "Your BloodBridge account access is paused.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountBlockedPage() {
  return <AccountBlockedScreen />;
}
