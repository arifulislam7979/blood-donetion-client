"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboardSession } from "@/hooks/use-dashboard-session";
import { AccountBlockedCard } from "./account-blocked-card";
import { DashboardLoading } from "./dashboard-loading";
import { DashboardSessionError } from "./dashboard-session-error";

export function AccountBlockedScreen() {
  const router = useRouter();
  const { user, isPending, error, refetch } = useDashboardSession({
    redirectToLogin: false,
    redirectBlocked: false,
  });

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      if (!error) router.replace("/login?callbackUrl=%2Fdashboard");
      return;
    }

    if (user.status !== "blocked") {
      router.replace("/dashboard");
    }
  }, [error, isPending, router, user]);

  if (isPending) {
    return <DashboardLoading message="Checking your account status" />;
  }

  if (error && !user) {
    return <DashboardSessionError onRetry={() => refetch()} />;
  }

  if (!user) {
    return <DashboardLoading message="Redirecting to sign in" />;
  }

  if (user.status !== "blocked") {
    return <DashboardLoading message="Returning to your dashboard" />;
  }

  return <AccountBlockedCard user={user} />;
}
