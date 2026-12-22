import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Register as a Donor",
  description:
    "Create your free BloodBridge donor profile with your blood group, district, and upazila, and help patients find a matching donor when every minute counts.",
  path: "/register",
});

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
