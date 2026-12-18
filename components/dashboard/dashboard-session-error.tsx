"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, Droplet, House, RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DashboardSessionErrorProps = {
  onRetry: () => Promise<unknown> | unknown;
};

export function DashboardSessionError({ onRetry }: DashboardSessionErrorProps) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryFailed, setRetryFailed] = useState(false);

  async function handleRetry() {
    setIsRetrying(true);
    setRetryFailed(false);

    try {
      await onRetry();
    } catch {
      setRetryFailed(true);
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#EBECE4] px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full border-[28px] border-[#E2E1D8]/80"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-stone-300/75 bg-white p-6 shadow-[0_24px_70px_-36px_rgba(41,37,36,0.4)] sm:p-8">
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
          <CircleAlert className="size-6" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-stone-950">
          We couldn&apos;t load your session
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
          You haven&apos;t been signed out. This is usually a brief connection
          problem, so try loading your dashboard again.
        </p>

        {retryFailed ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            The retry didn&apos;t go through. Check your connection and try
            again.
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            onClick={handleRetry}
            disabled={isRetrying}
            className="h-11 flex-1 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
          >
            <RefreshCw
              className={cn("size-4", isRetrying && "animate-spin")}
              aria-hidden="true"
            />
            {isRetrying ? "Trying again..." : "Try again"}
          </Button>
          <Link
            href="/login?callbackUrl=%2Fdashboard"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 flex-1 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4] hover:text-stone-950",
            )}
          >
            Sign in instead
          </Link>
        </div>

        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-stone-500 outline-none transition-colors hover:text-stone-900 focus-visible:ring-3 focus-visible:ring-red-600/35"
        >
          <House className="size-3.5" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </main>
  );
}
