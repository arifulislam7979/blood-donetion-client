import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ListTableSkeleton({
  rows = 5,
  label = "Loading list",
}: {
  rows?: number;
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="space-y-3 px-5 py-5 sm:px-6"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-14 animate-pulse rounded-2xl border border-stone-200/80 bg-[#F7F7F2]"
        />
      ))}
    </div>
  );
}

export function ListErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="m-5 flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-5 sm:m-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-stone-950">{title}</h3>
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
    </div>
  );
}

export function ListEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-5 py-12 text-center sm:px-6">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-700">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
