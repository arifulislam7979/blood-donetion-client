"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarDays,
  Clock3,
  Droplets,
  Eye,
  Heart,
  MapPin,
  RefreshCw,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { PaginationControls } from "@/components/dashboard/pagination-controls";
import { DonationRequestDonateDialog } from "@/components/dashboard/donation-request-dialogs";
import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { normalizeDashboardUser } from "@/lib/dashboard-user";
import {
  formatDonationDate,
  formatDonationTime,
  type PublicDonationRequest,
  type PublicDonationRequestListResponse,
} from "@/lib/donation-requests";
import {
  buildPaginationMeta,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from "@/lib/pagination";

const PAGE_SIZE = DEFAULT_PAGE_SIZE;
const FALLBACK_PAGINATION = buildPaginationMeta(1, DEFAULT_PAGE_SIZE, 0);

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
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = normalizeDashboardUser(session?.user);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [state, setState] = useState<ListState>({ status: "loading" });
  const [donateTarget, setDonateTarget] =
    useState<PublicDonationRequest | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setState({ status: "loading" });

      try {
        const params = new URLSearchParams({
          status: "pending",
          page: String(page),
          limit: String(PAGE_SIZE),
        });
        const response = await fetch(
          apiUrl(`/donation-requests/public?${params.toString()}`),
          {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: controller.signal,
          },
        );
        const body = (await response.json().catch(() => null)) as
          | (PublicDonationRequestListResponse & {
              error?: string;
              message?: string;
            })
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
              body?.message ||
              body?.error ||
              "Please check your connection and try again.",
          });
          return;
        }

        const { pagination } = body;
        if (pagination.total <= 10 && page !== 1) {
          setPage(1);
          return;
        }
        if (
          pagination.total > 10 &&
          page > Math.max(1, pagination.totalPages)
        ) {
          setPage(Math.max(1, pagination.totalPages));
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

  function handleView(requestId: string) {
    if (sessionPending) return;

    const detailPath = `/donation-requests/${encodeURIComponent(requestId)}`;

    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(detailPath)}`);
      return;
    }

    router.push(detailPath);
  }

  function handleDonate(request: PublicDonationRequest) {
    if (sessionPending) return;

    const detailPath = `/donation-requests/${encodeURIComponent(request.id)}`;

    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(detailPath)}`);
      return;
    }

    if (request.status !== "pending" || request.requesterId === user.id) {
      return;
    }

    setDonateTarget(request);
  }

  return (
    <div className="bg-[#EBECE4] text-stone-900">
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
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              {state.requests.map((request) => {
                const canDonate =
                  request.status === "pending" &&
                  request.requesterId !== user?.id;

                return (
                <article
                  key={request.id}
                  className="flex flex-col rounded-2xl border border-stone-200/90 bg-[#F7F7F2]/70 p-5 transition-colors hover:border-red-200 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-[0.16em] text-stone-500 uppercase">
                        Recipient
                      </p>
                      <h3 className="mt-1 text-base font-semibold tracking-tight break-words text-stone-950">
                        {request.recipientName}
                      </h3>
                    </div>
                    <span
                      aria-label={`Blood group ${request.bloodGroup}`}
                      className="inline-flex min-w-12 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-base font-bold text-red-700"
                    >
                      {request.bloodGroup}
                    </span>
                  </div>

                  <dl className="mt-4 flex-1 space-y-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-stone-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="sr-only">Location</dt>
                        <dd className="font-medium text-stone-900">
                          {request.recipientDistrict}
                        </dd>
                        <dd className="mt-0.5 text-xs text-stone-500">
                          {request.recipientUpazila}
                        </dd>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-stone-700">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          className="size-3.5 shrink-0 text-stone-400"
                          aria-hidden="true"
                        />
                        <dt className="sr-only">Donation date</dt>
                        <dd className="text-sm whitespace-nowrap">
                          {formatDonationDate(request.donationDate)}
                        </dd>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock3
                          className="size-3.5 shrink-0 text-stone-400"
                          aria-hidden="true"
                        />
                        <dt className="sr-only">Donation time</dt>
                        <dd className="text-sm whitespace-nowrap">
                          {formatDonationTime(request.donationTime)}
                        </dd>
                      </div>
                    </div>
                  </dl>

                  <div className="mt-5 flex items-center gap-2 border-t border-stone-200/80 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleView(request.id)}
                      disabled={sessionPending}
                      className="h-9 flex-1 rounded-xl border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950 disabled:opacity-50"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      View
                    </Button>
                    {canDonate ? (
                      <Button
                        type="button"
                        onClick={() => handleDonate(request)}
                        disabled={sessionPending}
                        className="h-9 flex-1 rounded-xl bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        <Heart className="size-3.5" aria-hidden="true" />
                        Donate Now
                      </Button>
                    ) : null}
                  </div>
                </article>
                );
              })}
            </div>
          ) : null}

          <PaginationControls
            pagination={
              state.status === "ready"
                ? state.pagination
                : FALLBACK_PAGINATION
            }
            onPageChange={(nextPage) => {
              if (state.status !== "ready") return;
              if (state.pagination.total <= 10 || nextPage < 1) return;
              if (nextPage > Math.max(1, state.pagination.totalPages)) return;
              setPage(nextPage);
            }}
            itemLabel="requests"
            disabled={state.status !== "ready"}
          />
        </section>
      </main>

      {donateTarget && user ? (
        <DonationRequestDonateDialog
          key={donateTarget.id}
          request={donateTarget}
          donorName={user.name}
          donorEmail={user.email}
          onClose={() => setDonateTarget(null)}
          onDonated={() => {
            setDonateTarget(null);
            setRefreshKey((key) => key + 1);
          }}
        />
      ) : null}
    </div>
  );
}
