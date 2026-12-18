import {
  CheckCircle2,
  Clock3,
  LoaderCircle,
  XCircle,
} from "lucide-react";
import {
  DONATION_REQUEST_STATUS_LABELS,
  type DonationRequestStatus,
} from "@/lib/donation-requests";
import { cn } from "@/lib/utils";

export const fieldClassName =
  "h-10 rounded-xl border-stone-300 bg-white px-3 text-sm text-stone-900 disabled:cursor-not-allowed disabled:bg-[#F3F2EC] disabled:text-stone-600 disabled:opacity-100";

export const selectClassName =
  "h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:bg-[#F3F2EC] disabled:text-stone-600";

const STATUS_META: Record<
  DonationRequestStatus,
  {
    className: string;
    icon: typeof Clock3;
  }
> = {
  pending: {
    className: "border-amber-200 bg-amber-50 text-amber-800",
    icon: Clock3,
  },
  inprogress: {
    className: "border-sky-200 bg-sky-50 text-sky-800",
    icon: LoaderCircle,
  },
  done: {
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  canceled: {
    className: "border-stone-300 bg-stone-100 text-stone-700",
    icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: DonationRequestStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        meta.className,
      )}
    >
      <Icon
        className={cn(
          "size-3.5",
          status === "inprogress" && "animate-spin [animation-duration:2.5s]",
        )}
        aria-hidden="true"
      />
      {DONATION_REQUEST_STATUS_LABELS[status]}
    </span>
  );
}

export function BloodGroupBadge({ bloodGroup }: { bloodGroup: string }) {
  return (
    <span className="inline-flex min-w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-sm font-bold text-red-700">
      {bloodGroup}
    </span>
  );
}
