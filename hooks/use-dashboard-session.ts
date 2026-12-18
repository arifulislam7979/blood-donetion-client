"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { normalizeDashboardUser } from "@/lib/dashboard-user";

type UseDashboardSessionOptions = {
  /** Send guests to /login with a callbackUrl once the session request settles. */
  redirectToLogin?: boolean;
  /** Send blocked accounts to /account-blocked once the session request settles. */
  redirectBlocked?: boolean;
};

/**
 * Reads the Better Auth session for private dashboard routes.
 *
 * Redirects only happen after Better Auth has finished loading (`isPending`
 * is false). While the session is loading, or if the request fails, callers
 * should render a loading/error state instead of bouncing to /login.
 */
export function useDashboardSession({
  redirectToLogin = true,
  redirectBlocked = true,
}: UseDashboardSessionOptions = {}) {
  const { data: session, isPending, isRefetching, error, refetch } =
    authClient.useSession();
  const pathname = usePathname();
  const router = useRouter();

  const user = useMemo(
    () => normalizeDashboardUser(session?.user),
    [session?.user],
  );

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      if (!redirectToLogin || error) return;

      const currentPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : pathname;
      const callbackUrl = currentPath.startsWith("/dashboard")
        ? currentPath
        : "/dashboard";

      router.replace(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    if (redirectBlocked && user.status === "blocked") {
      router.replace("/account-blocked");
    }
  }, [
    error,
    isPending,
    pathname,
    redirectBlocked,
    redirectToLogin,
    router,
    user,
  ]);

  return {
    user,
    isPending,
    isRefetching,
    error,
    refetch,
  };
}
