"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplet,
  Droplets,
  HandCoins,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  type DashboardOverviewData,
  type DonationRequest,
  type StaffStats,
} from "@/lib/donation-requests";
import { formatFundingAmount } from "@/lib/funding";
import {
  ROLE_LABELS,
  ROLE_WORKSPACE_LABELS,
  type DashboardRole,
} from "@/lib/dashboard-user";
import { cn } from "@/lib/utils";
import { useDashboardUser } from "./dashboard-user-context";
import { DashboardStaffCharts } from "./dashboard-charts";
import { DonationRequestsSection } from "./donation-requests-section";

const ROLE_INTRO: Record<DashboardRole, string> = {
  donor:
    "Track the requests you have created and keep every donation up to date.",
  volunteer:
    "Keep the request desk moving and monitor the network at a glance.",
  admin:
    "Oversee requests, donors, and the community fund from one calm workspace.",
};

const ROLE_ICONS: Record<DashboardRole, LucideIcon> = {
  donor: HeartHandshake,
  volunteer: CheckCircle2,
  admin: ShieldCheck,
};

type LoadState =
  | { status: "loading" }
  | { status: "ready"; data: DashboardOverviewData }
  | { status: "error"; message: string };

type OverviewResult =
  | { ok: true; data: DashboardOverviewData }
  | { ok: false; message: string };

async function requestOverview(): Promise<OverviewResult> {
  try {
    const response = await fetch("/api/dashboard/overview", {
      cache: "no-store",
    });
    const body = (await response.json().catch(() => null)) as
      | (DashboardOverviewData & { error?: string })
      | null;

    if (!response.ok || !body) {
      return {
        ok: false,
        message: body?.error || "Please check your connection and try again.",
      };
    }

    return { ok: true, data: body };
  } catch {
    return {
      ok: false,
      message: "Please check your connection and try again.",
    };
  }
}

type StatCardConfig = {
  key: keyof StaffStats;
  title: string;
  caption: string;
  icon: LucideIcon;
  accentClassName: string;
};

const STAT_CARDS: readonly StatCardConfig[] = [
  {
    key: "totalDonors",
    title: "Total Users (Donors)",
    caption: "Registered donor accounts",
    icon: UsersRound,
    accentClassName: "bg-red-50 text-red-600",
  },
  {
    key: "totalFunding",
    title: "Total Funding",
    caption: "Verified paid contributions",
    icon: HandCoins,
    accentClassName: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "totalRequests",
    title: "Total Blood Donation Request",
    caption: "Requests across BloodBridge",
    icon: Droplets,
    accentClassName: "bg-sky-50 text-sky-700",
  },
];

function formatStatValue(key: keyof StaffStats, stats: StaffStats): string {
  if (key === "totalFunding") {
    return formatFundingAmount(stats.totalFunding);
  }
  if (key === "totalDonors") {
    return stats.totalDonors.toLocaleString("en-US");
  }
  return stats.totalRequests.toLocaleString("en-US");
}

function OverviewLoading({ role }: { role: DashboardRole }) {
  if (role === "donor") {
    return (
      <section
        aria-label="Loading your recent donation requests"
        className="overflow-hidden rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-6"
      >
        <div className="flex animate-pulse flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <div className="h-3 w-24 rounded-full bg-[#E2E1D8]" />
            <div className="h-5 w-56 rounded-lg bg-[#E2E1D8]" />
            <div className="h-3 w-72 max-w-full rounded-full bg-[#EBECE4]" />
          </div>
          <div className="h-10 w-44 rounded-xl bg-[#EBECE4]" />
        </div>
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="h-16 animate-pulse rounded-2xl border border-stone-200/80 bg-[#F7F7F2]"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <div aria-label="Loading dashboard statistics" className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className="animate-pulse rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)] sm:p-6"
          >
            <div className="size-12 rounded-2xl bg-[#EBECE4]" />
            <div className="mt-5 h-9 w-28 rounded-lg bg-[#E2E1D8]" />
            <div className="mt-2 h-4 w-36 rounded-full bg-[#EBECE4]" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-[380px] animate-pulse rounded-3xl border border-stone-300/70 bg-white p-5 sm:p-6 lg:col-span-8">
          <div className="h-4 w-28 rounded-full bg-[#E2E1D8]" />
          <div className="mt-3 h-6 w-48 rounded-lg bg-[#EBECE4]" />
          <div className="mt-6 h-[250px] rounded-2xl bg-[#F7F7F2]" />
        </div>
        <div className="h-[380px] animate-pulse rounded-3xl border border-stone-300/70 bg-white p-5 sm:p-6 lg:col-span-4">
          <div className="h-4 w-24 rounded-full bg-[#E2E1D8]" />
          <div className="mt-3 h-6 w-40 rounded-lg bg-[#EBECE4]" />
          <div className="mx-auto mt-6 size-44 rounded-full bg-[#F7F7F2]" />
        </div>
      </div>
    </div>
  );
}

function OverviewError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <section
      role="alert"
      className="flex flex-col items-start gap-4 rounded-3xl border border-red-200 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-stone-950">
            We couldn&apos;t load your dashboard
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">
            {message}
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Try again
      </Button>
    </section>
  );
}

export function DashboardOverview() {
  const user = useDashboardUser();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [requests, setRequests] = useState<DonationRequest[]>([]);

  const applyOverviewResult = useCallback((result: OverviewResult) => {
    if (!result.ok) {
      setState({ status: "error", message: result.message });
      return;
    }

    if (result.data.role === "donor") {
      setRequests(result.data.recentRequests);
    }
    setState({ status: "ready", data: result.data });
  }, []);

  useEffect(() => {
    let cancelled = false;
    void requestOverview().then((result) => {
      if (!cancelled) applyOverviewResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [applyOverviewResult, user.id, user.role]);

  const handleRetry = useCallback(() => {
    setState({ status: "loading" });
    void requestOverview().then(applyOverviewResult);
  }, [applyOverviewResult]);

  const handleRequestUpdated = useCallback((updated: DonationRequest) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === updated.id ? updated : request,
      ),
    );
  }, []);

  const handleRequestDeleted = useCallback((id: string) => {
    setRequests((current) => current.filter((request) => request.id !== id));
  }, []);

  const RoleIcon = ROLE_ICONS[user.role];
  const isDonor = user.role === "donor";
  const staffData =
    state.status === "ready" && state.data.role !== "donor"
      ? state.data
      : null;
  const staffStats = staffData?.stats ?? null;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 size-80 rounded-full bg-[#EBECE4]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 -right-4 size-40 rounded-full border-[22px] border-[#E2E1D8]"
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50/70 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-red-700 uppercase">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-red-600"
              />
              {ROLE_WORKSPACE_LABELS[user.role]}
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-stone-950 sm:text-[28px] sm:leading-tight">
              Welcome back, {user.name}.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-[15px]">
              You&apos;re signed in as a{" "}
              <span className="font-semibold text-stone-900">
                {ROLE_LABELS[user.role]}
              </span>
              . {ROLE_INTRO[user.role]}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300/85 bg-[#F7F7F2] px-3 py-1.5 text-xs font-semibold text-stone-800">
                <RoleIcon
                  className="size-3.5 text-red-600"
                  aria-hidden="true"
                />
                Role: {ROLE_LABELS[user.role]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-500"
                />
                Active account
              </span>
            </div>
          </div>

          <div className="relative hidden shrink-0 lg:block" aria-hidden="true">
            <div className="flex size-32 flex-col items-center justify-center rounded-full border border-stone-300/80 bg-[#EBECE4] text-stone-900 shadow-inner lg:size-36">
              {isDonor ? (
                user.bloodGroup ? (
                  <>
                    <Droplet className="size-5 fill-red-600 text-red-600" />
                    <span className="mt-1 text-3xl font-bold tracking-tight">
                      {user.bloodGroup}
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                      Blood group
                    </span>
                  </>
                ) : (
                  <>
                    <HeartHandshake className="size-7 text-red-600" />
                    <span className="mt-2 text-sm font-semibold">Donor</span>
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                      Member
                    </span>
                  </>
                )
              ) : (
                <>
                  <RoleIcon className="size-7 text-red-600" />
                  <span className="mt-2 text-sm font-semibold">
                    {ROLE_LABELS[user.role]}
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                    Operations
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {state.status === "loading" ? <OverviewLoading role={user.role} /> : null}

      {state.status === "error" ? (
        <OverviewError message={state.message} onRetry={handleRetry} />
      ) : null}

      {state.status === "ready" && isDonor && requests.length > 0 ? (
        <DonationRequestsSection
          requests={requests}
          viewerRole="donor"
          onUpdated={handleRequestUpdated}
          onDeleted={handleRequestDeleted}
          eyebrow="Recent activity"
          title="Recent Donation Requests"
          description="Your 3 most recent requests, with quick actions to keep them up to date."
          headerAction={
            <Link
              href="/dashboard/my-donation-requests"
              className={cn(
                buttonVariants({ size: "sm" }),
                "h-10 w-fit rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-[0_10px_20px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700",
              )}
            >
              View My All Request
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : null}

      {state.status === "ready" && staffStats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {STAT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.key}
                className="rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)] sm:p-6"
              >
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-2xl",
                    card.accentClassName,
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-5 text-3xl font-bold tracking-tight text-stone-950 tabular-nums">
                  {formatStatValue(card.key, staffStats)}
                </p>
                <h2 className="mt-1.5 text-sm font-semibold text-stone-900">
                  {card.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-500">
                  {card.caption}
                </p>
              </article>
            );
          })}
        </div>
      ) : null}

      {staffData && staffStats ? (
        <DashboardStaffCharts
          stats={staffStats}
          analytics={staffData.analytics}
        />
      ) : null}
    </div>
  );
}
