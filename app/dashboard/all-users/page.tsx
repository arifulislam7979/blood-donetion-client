import type { Metadata } from "next";
import { AllUsersManager } from "@/components/dashboard/all-users-manager";

export const instant = false;

export const metadata: Metadata = {
  title: "All Users",
};

export default function AllUsersPage() {
  return <AllUsersManager />;
}
