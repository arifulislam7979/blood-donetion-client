"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Droplet, House, LoaderCircle, LogOut, ShieldAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getInitials, type DashboardUser } from "@/lib/dashboard-user";
import { cn } from "@/lib/utils";

type AccountBlockedCardProps = {
  user: DashboardUser;
};

export function AccountBlockedCard({ user }: AccountBlockedCardProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSignOut() {
    if (isSigningOut) return;

    setErrorMessage(null);
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setErrorMessage(
          error.message || "We couldn't sign you out. Please try again.",
        );
        setIsSigningOut(false);
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setErrorMessage("We couldn't sign you out. Please try again.");
      setIsSigningOut(false);
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#EBECE4] px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-24 size-72 rounded-full bg-[#E2E1D8]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-24 size-80 rounded-full border-[28px] border-[#E2E1D8]/80"
      />

      <div className="relative w-full max-w-lg rounded-3xl border border-stone-300/75 bg-white p-6 shadow-[0_24px_70px_-36px_rgba(41,37,36,0.4)] sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-red-600/35"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-red-600 text-white">
            <Droplet className="size-5 fill-current" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-stone-950">
            Blood<span className="text-red-600">Bridge</span>
          </span>
        </Link>

        <div className="mt-8 flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </div>

        <p className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
          Access paused
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">
          Your account has been blocked
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          Private BloodBridge pages and actions are unavailable while your
          account is blocked. If you think this is a mistake, contact the
          BloodBridge coordination team.
        </p>

        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#EBECE4]/80 px-4 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
            {getInitials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-stone-900">
              {user.name}
            </p>
            {user.email ? (
              <p className="truncate text-xs text-stone-500">{user.email}</p>
            ) : null}
          </div>
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="h-11 flex-1 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
          >
            {isSigningOut ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
            {isSigningOut ? "Signing out..." : "Sign out"}
          </Button>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 flex-1 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4] hover:text-stone-950",
            )}
          >
            <House className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
