"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/lib/pagination";

type PaginationControlsProps = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  disabled?: boolean;
};

export function PaginationControls({
  pagination,
  onPageChange,
  itemLabel = "results",
  disabled = false,
}: PaginationControlsProps) {
  const { page, limit, pageSize, total, totalPages } = pagination;
  const effectivePageSize = pageSize || limit;
  const start = total === 0 ? 0 : (page - 1) * effectivePageSize + 1;
  const end = Math.min(page * effectivePageSize, total);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 border-t border-stone-200/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <p className="text-xs text-stone-600">
        Showing{" "}
        <span className="font-semibold text-stone-900 tabular-nums">
          {start}–{end}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-stone-900 tabular-nums">
          {total}
        </span>{" "}
        {itemLabel}
      </p>

      {totalPages > 0 ? (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={disabled || page <= 1}
            aria-label="Previous page"
            className="h-9 rounded-xl border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950 disabled:opacity-45"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            Previous
          </Button>
          <span
            aria-live="polite"
            className="px-2 text-xs font-semibold text-stone-700 tabular-nums"
          >
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={disabled || page >= totalPages}
            aria-label="Next page"
            className="h-9 rounded-xl border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950 disabled:opacity-45"
          >
            Next
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </nav>
  );
}
