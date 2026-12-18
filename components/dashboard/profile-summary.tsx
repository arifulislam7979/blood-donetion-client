"use client";

import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Droplet,
  Mail,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  getInitials,
  getUserLocation,
  ROLE_LABELS,
} from "@/lib/dashboard-user";
import { cn } from "@/lib/utils";
import { useDashboardUser } from "./dashboard-user-context";

function ProfileDetail({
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
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EBECE4] text-stone-600">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold tracking-[0.14em] text-stone-500 uppercase">
          {label}
        </dt>
        <dd
          title={value}
          className={cn(
            "mt-1 truncate text-sm font-medium",
            muted ? "text-stone-400" : "text-stone-900",
          )}
        >
          {value}
        </dd>
      </div>
    </div>
  );
}

export function ProfileSummary() {
  const user = useDashboardUser();
  const location = getUserLocation(user);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8 lg:col-span-5">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center lg:flex-col lg:items-start xl:flex-row xl:items-center">
          <Avatar className="size-20 shrink-0 border-4 border-[#EBECE4] shadow-sm">
            {user.image ? (
              <AvatarImage
                src={user.image}
                alt={`${user.name} profile photo`}
                className="object-cover"
              />
            ) : null}
            <AvatarFallback className="bg-stone-900 text-xl font-semibold text-white">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
              BloodBridge member
            </p>
            <h2 className="mt-1.5 truncate text-2xl font-bold tracking-tight text-stone-950">
              {user.name}
            </h2>
            {user.email ? (
              <p className="mt-1 truncate text-sm text-stone-500">
                {user.email}
              </p>
            ) : null}

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300/80 bg-[#EBECE4]/70 px-3 py-1 text-xs font-semibold text-stone-700">
                <BadgeCheck
                  className="size-3.5 text-red-600"
                  aria-hidden="true"
                />
                {ROLE_LABELS[user.role]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-500"
                />
                Active account
              </span>
            </div>
          </div>
        </div>

        <div className="mt-7 rounded-2xl bg-[#EBECE4]/75 p-4 text-xs leading-relaxed text-stone-600">
          Your name, email, role and account status are managed by BloodBridge
          and shown here for reference.
        </div>
      </section>

      <section className="rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8 lg:col-span-7">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
          Account details
        </p>
        <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
          Membership snapshot
        </h2>

        <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <ProfileDetail icon={UserRound} label="Full name" value={user.name} />
          <ProfileDetail
            icon={Mail}
            label="Email address"
            value={user.email || "Not added yet"}
            muted={!user.email}
          />
          <ProfileDetail
            icon={ShieldCheck}
            label="Role"
            value={ROLE_LABELS[user.role]}
          />
          <ProfileDetail
            icon={Droplet}
            label="Blood group"
            value={user.bloodGroup ?? "Not added yet"}
            muted={!user.bloodGroup}
          />
          <ProfileDetail
            icon={BadgeCheck}
            label="Account status"
            value={user.status === "active" ? "Active" : "Blocked"}
          />
          <ProfileDetail
            icon={MapPin}
            label="Location"
            value={location ?? "Not added yet"}
            muted={!location}
          />
        </dl>
      </section>
    </div>
  );
}
