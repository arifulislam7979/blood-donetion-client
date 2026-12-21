"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Eye,
  LoaderCircle,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import type { DashboardRole } from "@/lib/dashboard-user";
import {
  DONATION_REQUEST_STATUSES,
  DONATION_REQUEST_STATUS_LABELS,
  formatDonationDate,
  formatDonationTime,
  type DonationRequest,
  type DonationRequestStatus,
} from "@/lib/donation-requests";
import { cn } from "@/lib/utils";
import {
  DonationRequestDeleteDialog,
  DonationRequestEditDialog,
  DonationRequestViewDialog,
} from "./donation-request-dialogs";
import { BloodGroupBadge, StatusBadge } from "./donation-request-ui";

type DonationRequestsSectionProps = {
  requests: DonationRequest[];
  viewerRole: DashboardRole;
  onUpdated: (request: DonationRequest) => void;
  onDeleted: (id: string) => void;
  eyebrow?: string;
  title?: string;
  description?: string;
  headerAction?: ReactNode;
  footer?: ReactNode;
  emptyState?: ReactNode;
  showRequesterColumn?: boolean;
};

export function DonationRequestsSection({
  requests,
  viewerRole,
  onUpdated,
  onDeleted,
  eyebrow = "Donation requests",
  title = "Donation Requests",
  description,
  headerAction,
  footer,
  emptyState,
  showRequesterColumn = false,
}: DonationRequestsSectionProps) {
  const [viewing, setViewing] = useState<DonationRequest | null>(null);
  const [editing, setEditing] = useState<DonationRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null,
  );
  const [busyStatus, setBusyStatus] = useState<{
    id: string;
    status: DonationRequestStatus;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const isStaff = viewerRole === "volunteer" || viewerRole === "admin";
  const canEdit = viewerRole === "donor" || viewerRole === "admin";
  const canDelete = viewerRole === "donor" || viewerRole === "admin";

  async function handleStatusChange(
    request: DonationRequest,
    nextStatus: DonationRequestStatus,
  ) {
    if (busyStatus || nextStatus === request.status) return;

    setActionError(null);
    setBusyStatus({ id: request.id, status: nextStatus });

    try {
      const response = await apiFetch(
        `/donation-requests/${request.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      const body = (await response.json().catch(() => null)) as {
        data?: DonationRequest;
        message?: string;
      } | null;

      if (!response.ok || !body?.data) {
        setActionError(
          body?.message || "We couldn't update this donation request.",
        );
        return;
      }

      onUpdated(body.data);
    } catch {
      setActionError("We couldn't update this donation request. Try again.");
    } finally {
      setBusyStatus(null);
    }
  }

  const headings = [
    ...(showRequesterColumn ? ["Requester"] : []),
    "Recipient Name",
    "Recipient Location",
    "Donation Date",
    "Donation Time",
    "Blood Group",
    "Donation Status",
    "Donor Info",
    "Actions",
  ];

  return (
    <>
      <section className="overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
        <div className="flex flex-col gap-4 border-b border-stone-200/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-stone-600">
                {description}
              </p>
            ) : null}
          </div>

          {headerAction ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {headerAction}
            </div>
          ) : null}
        </div>

        {actionError ? (
          <div
            role="alert"
            className="mx-5 mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
              className="rounded-md p-0.5 text-red-500 transition hover:text-red-800 focus-visible:ring-2 focus-visible:ring-red-600/30 focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {requests.length === 0 && emptyState ? (
          emptyState
        ) : (
          <div className="overflow-x-auto">
            <table
              className={cn(
                "w-full border-collapse text-left",
                showRequesterColumn ? "min-w-[1200px]" : "min-w-[1080px]",
              )}
            >
              <caption className="sr-only">{title}</caption>
              <thead>
                <tr className="border-b border-stone-200 bg-[#F7F7F2]">
                  {headings.map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-2.5 py-3 align-bottom text-[10px] leading-tight font-semibold tracking-[0.08em] text-stone-500 uppercase first:pl-5 last:pr-5"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => {
                  const isRowBusy = busyStatus?.id === request.id;
                  const shownStatus =
                    isRowBusy && busyStatus ? busyStatus.status : request.status;

                  return (
                    <tr
                      key={request.id}
                      className="border-b border-stone-200/80 align-top transition-colors last:border-b-0 hover:bg-[#F7F7F2]/70"
                    >
                      {showRequesterColumn ? (
                        <td className="max-w-44 px-2.5 py-4 pl-5">
                          {request.requesterName || request.requesterEmail ? (
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-950">
                                <UserRound
                                  className="size-3.5 shrink-0 text-stone-400"
                                  aria-hidden="true"
                                />
                                <span
                                  className="truncate"
                                  title={
                                    request.requesterName ??
                                    "BloodBridge requester"
                                  }
                                >
                                  {request.requesterName ??
                                    "BloodBridge requester"}
                                </span>
                              </p>
                              {request.requesterEmail ? (
                                <a
                                  href={`mailto:${request.requesterEmail}`}
                                  title={request.requesterEmail}
                                  className="mt-1 flex items-center gap-1.5 truncate text-xs text-red-700 hover:underline"
                                >
                                  <Mail
                                    className="size-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">
                                    {request.requesterEmail}
                                  </span>
                                </a>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-stone-500">
                              Unknown requester
                            </span>
                          )}
                        </td>
                      ) : null}

                      <td
                        className={cn(
                          "px-2.5 py-4",
                          !showRequesterColumn && "pl-5",
                        )}
                      >
                        <p className="font-semibold text-stone-950">
                          {request.recipientName}
                        </p>
                      </td>
                      <td className="px-2.5 py-4">
                        <p className="text-sm font-medium text-stone-900">
                          {request.recipientDistrict}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                          <MapPin className="size-3" aria-hidden="true" />
                          {request.recipientUpazila}
                        </p>
                      </td>
                      <td className="px-2.5 py-4 text-sm whitespace-nowrap text-stone-700">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays
                            className="size-3.5 text-stone-400"
                            aria-hidden="true"
                          />
                          {formatDonationDate(request.donationDate)}
                        </span>
                      </td>
                      <td className="px-2.5 py-4 text-sm whitespace-nowrap text-stone-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3
                            className="size-3.5 text-stone-400"
                            aria-hidden="true"
                          />
                          {formatDonationTime(request.donationTime)}
                        </span>
                      </td>
                      <td className="px-2.5 py-4">
                        <BloodGroupBadge bloodGroup={request.bloodGroup} />
                      </td>
                      <td className="px-2.5 py-4">
                        <StatusBadge status={request.status} />
                      </td>
                      <td className="max-w-48 px-2.5 py-4">
                        {request.status === "inprogress" ? (
                          request.donorName || request.donorEmail ? (
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 text-sm font-medium text-stone-900">
                                <UserRound
                                  className="size-3.5 shrink-0 text-stone-400"
                                  aria-hidden="true"
                                />
                                <span
                                  className="truncate"
                                  title={request.donorName ?? "Assigned donor"}
                                >
                                  {request.donorName ?? "Assigned donor"}
                                </span>
                              </p>
                              {request.donorEmail ? (
                                <a
                                  href={`mailto:${request.donorEmail}`}
                                  title={request.donorEmail}
                                  className="mt-1 flex items-center gap-1.5 truncate text-xs text-red-700 hover:underline"
                                >
                                  <Mail
                                    className="size-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">
                                    {request.donorEmail}
                                  </span>
                                </a>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-stone-500">
                              Awaiting donor details
                            </span>
                          )
                        ) : (
                          <span
                            className="text-stone-400"
                            aria-label="No donor info yet"
                          >
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-4 pr-5">
                        <div
                          className={cn(
                            "flex flex-wrap items-center gap-1.5",
                            isStaff
                              ? viewerRole === "admin"
                                ? "w-[252px]"
                                : "w-[200px]"
                              : "w-[236px]",
                          )}
                        >
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setViewing(request)}
                            className="h-8 rounded-lg border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View
                          </Button>

                          {canEdit ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setEditing(request)}
                              className="h-8 rounded-lg border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950"
                            >
                              <Pencil
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Edit
                            </Button>
                          ) : null}

                          {canDelete ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteTarget(request)}
                              className="h-8 rounded-lg border-red-200 bg-white px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 hover:text-red-800"
                            >
                              <Trash2
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Delete
                            </Button>
                          ) : null}

                          {isStaff ? (
                            <div className="flex items-center gap-1.5">
                              <select
                                aria-label={`Update donation status for ${request.recipientName}`}
                                title="Update donation status"
                                value={shownStatus}
                                disabled={isRowBusy}
                                onChange={(event) =>
                                  void handleStatusChange(
                                    request,
                                    event.target.value as DonationRequestStatus,
                                  )
                                }
                                className="h-8 w-[118px] rounded-lg border border-stone-300 bg-white px-2 text-xs font-semibold text-stone-700 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:bg-[#F3F2EC] disabled:text-stone-500"
                              >
                                {DONATION_REQUEST_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {DONATION_REQUEST_STATUS_LABELS[status]}
                                  </option>
                                ))}
                              </select>
                              {isRowBusy ? (
                                <LoaderCircle
                                  className="size-3.5 animate-spin text-stone-500"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </div>
                          ) : null}

                          {!isStaff && request.status === "inprogress" ? (
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  void handleStatusChange(request, "done")
                                }
                                disabled={isRowBusy}
                                className="h-8 rounded-lg border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900"
                              >
                                {isRowBusy &&
                                busyStatus?.status === "done" ? (
                                  <LoaderCircle
                                    className="size-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Check
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                Done
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  void handleStatusChange(request, "canceled")
                                }
                                disabled={isRowBusy}
                                className="h-8 rounded-lg border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 hover:text-amber-900"
                              >
                                {isRowBusy &&
                                busyStatus?.status === "canceled" ? (
                                  <LoaderCircle
                                    className="size-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <X className="size-3.5" aria-hidden="true" />
                                )}
                                Cancel
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {footer}
      </section>

      {viewing ? (
        <DonationRequestViewDialog
          key={viewing.id}
          request={viewing}
          showRequester={showRequesterColumn}
          onClose={() => setViewing(null)}
        />
      ) : null}

      {editing ? (
        <DonationRequestEditDialog
          key={editing.id}
          request={editing}
          onClose={() => setEditing(null)}
          onUpdated={onUpdated}
        />
      ) : null}

      {deleteTarget ? (
        <DonationRequestDeleteDialog
          key={deleteTarget.id}
          request={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={onDeleted}
        />
      ) : null}
    </>
  );
}
