"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Droplet,
  Droplets,
  FilePlus2,
  HandCoins,
  HeartHandshake,
  HeartPulse,
  Mail,
  MapPin,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardNavGroups } from "@/constants/dashboard-nav";
import {
  getFirstName,
  getUserLocation,
  ROLE_LABELS,
  ROLE_WORKSPACE_LABELS,
  type DashboardRole,
} from "@/lib/dashboard-user";
import { cn } from "@/lib/utils";
import { useDashboardUser } from "./dashboard-user-context";

type QuickAction = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const ROLE_INTRO: Record<DashboardRole, string> = {
  donor:
    "Your donor profile is ready when a neighbour needs it. Browse requests, or start one for someone you know.",
  volunteer:
    "Keep the request desk moving. Review in-progress donations, confirm outcomes, and help families find the right next step.",
  admin:
    "Oversee requests, users, and the community fund from one calm workspace built for coordination.",
};

const PRIMARY_ACTIONS: Record<DashboardRole, QuickAction> = {
  donor: {
    href: "/dashboard/create-donation-request",
    label: "Create donation request",
    icon: FilePlus2,
  },
  volunteer: {
    href: "/dashboard/all-blood-donation-request",
    label: "Open request desk",
    icon: Droplets,
  },
  admin: {
    href: "/dashboard/all-users",
    label: "Manage users",
    icon: UsersRound,
  },
};

const SECONDARY_ACTIONS: Record<DashboardRole, QuickAction> = {
  donor: {
    href: "/dashboard/my-donation-requests",
    label: "View my requests",
    icon: ClipboardList,
  },
  volunteer: {
    href: "/dashboard/funding",
    label: "View funding",
    icon: HandCoins,
  },
  admin: {
    href: "/dashboard/all-blood-donation-request",
    label: "Open request desk",
    icon: Droplets,
  },
};

function SnapshotRow({
  icon: Icon,
  label,
  value,
  muted = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EBECE4] text-stone-600">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium tracking-[0.12em] text-stone-500 uppercase">
          {label}
        </dt>
        <dd
          title={value}
          className={cn(
            "mt-0.5 truncate text-sm font-medium",
            muted ? "text-stone-400" : "text-stone-900",
          )}
        >
          {value}
        </dd>
      </div>
    </div>
  );
}

export function DashboardOverview() {
  const user = useDashboardUser();
  const groups = getDashboardNavGroups(user.role);
  const shortcuts = groups
    .flatMap((group) => group.items)
    .filter((item) => item.href !== "/dashboard");
  const firstName = getFirstName(user.name);
  const location = getUserLocation(user);
  const primaryAction = PRIMARY_ACTIONS[user.role];
  const secondaryAction = SECONDARY_ACTIONS[user.role];
  const PrimaryIcon = primaryAction.icon;
  const SecondaryIcon = secondaryAction.icon;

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

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50/70 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-red-700 uppercase">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-red-600"
              />
              {ROLE_WORKSPACE_LABELS[user.role]}
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-stone-950 sm:text-[28px] sm:leading-tight">
              Welcome back, {firstName}.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-[15px]">
              {ROLE_INTRO[user.role]}
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <Link
                href={primaryAction.href}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700",
                )}
              >
                <PrimaryIcon className="size-4" aria-hidden="true" />
                {primaryAction.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={secondaryAction.href}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-stone-300 bg-white px-5 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4] hover:text-stone-950",
                )}
              >
                <SecondaryIcon className="size-4" aria-hidden="true" />
                {secondaryAction.label}
              </Link>
            </div>
          </div>

          <div className="relative hidden shrink-0 lg:block" aria-hidden="true">
            <div className="flex size-32 flex-col items-center justify-center rounded-full border border-stone-300/80 bg-[#EBECE4] text-stone-900 shadow-inner lg:size-36">
              {user.bloodGroup ? (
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
                  <span className="mt-2 text-sm font-semibold">
                    {ROLE_LABELS[user.role]}
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                    Member
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)] sm:p-6 lg:col-span-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                Shortcuts
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
                Your workspace
              </h2>
            </div>
            <span className="rounded-full border border-stone-200 bg-[#EBECE4]/70 px-2.5 py-1 text-[11px] font-semibold text-stone-600">
              {shortcuts.length} places
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {shortcuts.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col rounded-2xl border border-stone-200/90 bg-[#F7F7F2] p-4 outline-none transition hover:border-red-200 hover:bg-white hover:shadow-[0_16px_35px_-28px_rgba(41,37,36,0.45)] focus-visible:ring-3 focus-visible:ring-red-600/30"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#E2E1D8] text-stone-800 transition-colors group-hover:bg-red-600 group-hover:text-white">
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="size-4 text-stone-400 transition group-hover:text-red-600"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-stone-950">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)] sm:p-6">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
              Account
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
              At a glance
            </h2>

            <dl className="mt-5 space-y-4">
              <SnapshotRow
                icon={ShieldCheck}
                label="Role"
                value={ROLE_LABELS[user.role]}
              />
              <SnapshotRow
                icon={Droplet}
                label="Blood group"
                value={user.bloodGroup ?? "Not added yet"}
                muted={!user.bloodGroup}
              />
              <SnapshotRow
                icon={MapPin}
                label="Location"
                value={location ?? "Not added yet"}
                muted={!location}
              />
              <SnapshotRow
                icon={Mail}
                label="Email"
                value={user.email || "Not added yet"}
                muted={!user.email}
              />
            </dl>

            <Link
              href="/dashboard/profile"
              className="mt-5 inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-red-700 transition-colors hover:text-red-800 focus-visible:ring-3 focus-visible:ring-red-600/30 focus-visible:outline-none"
            >
              View profile
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </section>

          <section className="relative overflow-hidden rounded-3xl border border-stone-400/30 bg-[#E2E1D8] p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="absolute -top-10 -right-8 size-28 rounded-full border-[14px] border-white/30"
            />
            <span className="relative flex size-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-xs">
              <HeartPulse className="size-5" aria-hidden="true" />
            </span>
            <h2 className="relative mt-4 text-base font-semibold tracking-tight text-stone-950">
              In an emergency, call first.
            </h2>
            <p className="relative mt-2 text-xs leading-relaxed text-stone-700">
              BloodBridge helps coordinate donors and requests. It does not
              replace emergency care. For a life-threatening emergency, call
              999 or go to the nearest emergency department.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
