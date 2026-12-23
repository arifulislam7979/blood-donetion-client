"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

/**
 * `/dashboard/funding` is a shortcut to the public funding page available to
 * every signed-in role. DashboardShell still guards the route (guests are sent
 * to sign in); once this mounts, replace the dashboard URL with the public
 * funding page.
 */
export function DashboardFundingRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/funding");
  }, [router]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2.5 rounded-3xl border border-stone-300/70 bg-white p-10 text-sm text-stone-600"
    >
      <LoaderCircle
        className="size-4 animate-spin text-red-600"
        aria-hidden="true"
      />
      Redirecting to funding...
    </div>
  );
}
