"use client";

import { useCallback } from "react";
import Link from "next/link";
import { Droplets, FilePlus2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDashboardUser } from "@/components/dashboard/dashboard-user-context";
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

export function AllDonationRequests() {
  const user = useDashboardUser();
  const isAdmin = user.role === "admin";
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
      <ListTableSkeleton label="Loading all donation requests" />
    ) : state.status === "error" ? (
      <ListErrorState
        title="We couldn't load donation requests"
        message={state.message}
        onRetry={retry}
      />
    ) : statusFilter === "all" ? (
      <ListEmptyState
        icon={Droplets}
        title="No donation requests yet"
        description="Requests created by donors, volunteers, and admins will appear here so the team can coordinate every donation."
      />
    ) : (
      <ListEmptyState
        icon={Droplets}
        title={`No ${DONATION_REQUEST_STATUS_LABELS[statusFilter].toLowerCase()} requests`}
        description={`There are no donation requests marked ${DONATION_REQUEST_STATUS_LABELS[statusFilter]} right now.`}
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
      viewerRole={user.role}
      onUpdated={handleUpdated}
      onDeleted={handleDeleted}
      showRequesterColumn
      eyebrow="Request desk"
      title="All Blood Donation Requests"
      description={
        isAdmin
          ? "Review every request, update donation statuses, edit request details, or delete requests that should no longer appear."
          : "Review every request and keep donation statuses up to date. Editing and deleting requests are limited to admins."
      }
      headerAction={
        <>
          <Link
            href="/dashboard/create-donation-request"
            className={cn(
              buttonVariants(),
              "h-9 rounded-xl bg-red-600 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-red-700",
            )}
          >
            <FilePlus2 className="size-3.5" aria-hidden="true" />
            Create Donation Request
          </Link>
          <StatusFilter
            id="all-requests-status-filter"
            value={statusFilter}
            options={DONATION_REQUEST_STATUS_FILTER_OPTIONS}
            onChange={changeStatusFilter}
            disabled={state.status === "loading"}
          />
        </>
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
