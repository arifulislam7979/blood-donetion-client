"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDonationRequestList } from "@/hooks/use-donation-request-list";
import {
  DONATION_REQUEST_STATUS_FILTER_OPTIONS,
  DONATION_REQUEST_STATUS_LABELS,
} from "@/lib/donation-requests";
import {
  buildPaginationMeta,
  DEFAULT_PAGE_SIZE,
} from "@/lib/pagination";
import { cn } from "@/lib/utils";
import { DonationRequestsSection } from "./donation-requests-section";
import {
  ListEmptyState,
  ListErrorState,
  ListTableSkeleton,
} from "./list-states";
import { PaginationControls } from "./pagination-controls";
import { StatusFilter } from "./status-filter";

const FALLBACK_PAGINATION = buildPaginationMeta(1, DEFAULT_PAGE_SIZE, 0);

export function MyDonationRequests() {
  const {
    statusFilter,
    state,
    changeStatusFilter,
    changePage,
    retry,
    refresh,
  } = useDonationRequestList();

  const handleUpdated = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleDeleted = useCallback(() => {
    refresh();
  }, [refresh]);

  const emptyState =
    state.status === "loading" ? (
      <ListTableSkeleton label="Loading your donation requests" />
    ) : state.status === "error" ? (
      <ListErrorState
        title="We couldn't load your donation requests"
        message={state.message}
        onRetry={retry}
      />
    ) : statusFilter === "all" ? (
      <ListEmptyState
        icon={ClipboardList}
        title="No donation requests yet"
        description="Create a request when you or someone you know needs blood. It will appear here as Pending so you can follow it through to Done."
        action={
          <Link
            href="/dashboard/create-donation-request"
            className={cn(
              buttonVariants(),
              "h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-[0_10px_20px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700",
            )}
          >
            <Plus className="size-4" aria-hidden="true" />
            Create donation request
          </Link>
        }
      />
    ) : (
      <ListEmptyState
        icon={ClipboardList}
        title={`No ${DONATION_REQUEST_STATUS_LABELS[statusFilter].toLowerCase()} requests`}
        description={`None of your donation requests are currently marked ${DONATION_REQUEST_STATUS_LABELS[statusFilter]}.`}
        action={
          <Button
            type="button"
            variant="outline"
            onClick={() => changeStatusFilter("all")}
            className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
          >
            Show all requests
          </Button>
        }
      />
    );

  return (
    <DonationRequestsSection
      requests={state.status === "ready" ? state.requests : []}
      viewerRole="donor"
      onUpdated={handleUpdated}
      onDeleted={handleDeleted}
      eyebrow="Donor tools"
      title="My Donation Requests"
      description="Every donation request you have created, with a status filter to follow each one from Pending to Done."
      headerAction={
        <StatusFilter
          id="my-requests-status-filter"
          value={statusFilter}
          options={DONATION_REQUEST_STATUS_FILTER_OPTIONS}
          onChange={changeStatusFilter}
          disabled={state.status === "loading"}
        />
      }
      footer={
        <PaginationControls
          pagination={
            state.status === "ready" ? state.pagination : FALLBACK_PAGINATION
          }
          onPageChange={changePage}
          itemLabel="requests"
          disabled={state.status !== "ready"}
        />
      }
      emptyState={emptyState}
    />
  );
}
