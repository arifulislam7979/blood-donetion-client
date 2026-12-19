"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  Clock3,
  Droplets,
  Eye,
  MapPin,
  RefreshCw,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { PaginationControls } from "@/components/dashboard/pagination-controls";
import {
  formatDonationDate,
  formatDonationTime,
  type PublicDonationRequest,
  type PublicDonationRequestListResponse,
} from "@/lib/donation-requests";
import type { PaginationMeta } from "@/lib/pagination";

const PAGE_SIZE = 10;

type ListState =
  | { status: "loading" }
  | {
      status: "ready";
      requests: PublicDonationRequest[];
      pagination: PaginationMeta;
    }
  | { status: "error"; message: string };

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading pending donation requests"
      className="space-y-3 px-5 py-5 sm:px-6"
    >
      <span className="sr-only">Loading pending donation requests</span>
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-2xl border border-stone-200/80 bg-[#F7F7F2]"
        />
      ))}
    </div>
  );
}

export default function DonationRequestsPage() {
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [state, setState] = useState<ListState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setState({ status: "loading" });

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });
        const response = await fetch(
          `/api/public/donation-requests?${params.toString()}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const body = (await response.json().catch(() => null)) as
          | (PublicDonationRequestListResponse & { error?: string })
          | null;

        if (controller.signal.aborted) return;

        if (
          !response.ok ||
          !body ||
          !Array.isArray(body.requests) ||
          !body.pagination
        ) {
          setState({
            status: "error",
            message:
              body?.error ||
              "Please check your connection and try again.",
          });
          return;
        }

        if (
          body.pagination.total > 0 &&
          page > body.pagination.totalPages
        ) {
          setPage(body.pagination.totalPages);
          return;
        }

        setState({
          status: "ready",
          requests: body.requests,
          pagination: body.pagination,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setState({
          status: "error",
          message: "Please check your connection and try again.",
        });
      }
    }

    void load();
    return () => controller.abort();
  }, [page, refreshKey]);

  const retry = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  return (
    <div className="min-h-screen bg-[#EBECE4] text-stone-900">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-red-700 shadow-xs">
            <Droplets className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            <span>Public pending list</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Donation Requests
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Browse blood donation requests that are still waiting for a donor.
            Sign in to open a request and see its full details.
          </p>
        </header>

        <section className="mt-8 overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
          <div className="flex flex-col gap-2 border-b border-stone-200/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                Open requests
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
                Pending Blood Donation Requests
              </h2>
            </div>
            {state.status === "ready" ? (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-amber-500"
                />
                {state.pagination.total}{" "}
                {state.pagination.total === 1 ? "request" : "requests"}
              </span>
            ) : null}
          </div>

          {state.status === "loading" ? <ListSkeleton /> : null}

          {state.status === "error" ? (
            <div
              role="alert"
              className="m-5 flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-5 sm:m-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <AlertTriangle className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-stone-950">
                    We couldn&apos;t load donation requests
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    {state.message}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={retry}
                className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : null}

          {state.status === "ready" && state.requests.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center sm:px-6">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-700">
                <Droplets className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
                No pending donation requests
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
                There are no pending requests right now. Please check back
                later or explore the donor directory.
              </p>
              <Link
                href="/search-donors"
                className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Search Donors
              </Link>
            </div>
          ) : null}

          {state.status === "ready" && state.requests.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <caption className="sr-only">
                    Pending blood donation requests
                  </caption>
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#F7F7F2]">
                      {[
                        "Recipient Name",
                        "Location",
                        "Blood Group",
                        "Date",
                        "Time",
                        "Action",
                      ].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="px-4 py-3 text-[10px] leading-tight font-semibold tracking-[0.08em] text-stone-500 uppercase first:pl-6 last:pr-6"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {state.requests.map((request) => (
                      <tr
                        key={request.id}
                        className="border-b border-stone-200/80 transition-colors last:border-b-0 hover:bg-[#F7F7F2]/70"
                      >
                        <td className="px-4 py-4 pl-6">
                          <p className="font-semibold text-stone-950">
                            {request.recipientName}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm font-medium text-stone-900">
                            {request.recipientDistrict}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                            <MapPin
                              className="size-3 shrink-0"
                              aria-hidden="true"
                            />
                            {request.recipientUpazila}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex min-w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-sm font-bold text-red-700">
                            {request.bloodGroup}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm whitespace-nowrap text-stone-700">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                              className="size-3.5 text-stone-400"
                              aria-hidden="true"
                            />
                            {formatDonationDate(request.donationDate)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm whitespace-nowrap text-stone-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3
                              className="size-3.5 text-stone-400"
                              aria-hidden="true"
                            />
                            {formatDonationTime(request.donationTime)}
                          </span>
                        </td>
                        <td className="px-4 py-4 pr-6">
                          <Link
                            href={`/donation-requests/${request.id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 transition hover:bg-[#EBECE4] hover:text-stone-950"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {state.pagination.total > 10 ? (
                <PaginationControls
                  pagination={state.pagination}
                  onPageChange={(nextPage) => {
                    if (nextPage >= 1) setPage(nextPage);
                  }}
                  itemLabel="requests"
                />
              ) : null}
            </>
          ) : null}
        </section>
      </main>

      <footer className="border-t border-stone-300/60 py-6 text-center text-xs text-stone-500">
        BloodBridge · Connecting donors with families in need.
      </footer>
    </div>
  );
}
