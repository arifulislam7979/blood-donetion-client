import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Community Fund",
  description:
    "Support the BloodBridge community fund and help keep blood donation coordination running across Bangladesh. View verified contributions and contribute securely.",
  path: "/funding",
});

export default function FundingLayout({ children }: { children: ReactNode }) {
  return children;
}
