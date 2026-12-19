import type { ReactNode } from "react";
import Footer from "@/components/shared/Footer";
import BloodDonationChatbot from "@/components/shared/BloodDonationChatbot";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#EBECE4] text-stone-900">
      <div className="flex flex-1 flex-col">{children}</div>
      <Footer />
      <BloodDonationChatbot />
    </div>
  );
}
