"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock3,
  Heart,
  Mail,
  MapPin,
  MessageSquareText,
  RefreshCw,
  UserRound,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { DonationRequestDonateDialog } from "@/components/dashboard/donation-request-dialogs";
import {
  BloodGroupBadge,
  StatusBadge,
} from "@/components/dashboard/donation-request-ui";
import { authClient } from "@/lib/auth-client";
import { normalizeDashboardUser } from "@/lib/dashboard-user";
import {
  formatDonationDate,
  formatDonationTime,
  type DonationRequest,
} from "@/lib/donation-requests";

type DetailState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; request: DonationRequest }
  | { status: "error"; message: string; notFound: boolean };

function displayText(value: string | null | undefined): string {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length > 0 ? text : "—";
}

function DetailItem({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: typeof UserRound;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border border-stone-200/90 bg-[#F7F7F2] p-3.5 ${className ?? ""}`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E2E1D8] text-stone-700">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold tracking-[0.12em] text-stone-500 uppercase">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-medium break-words text-stone-900">
          {children}
        </dd>
      </div>
    </div>
  );
}

function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[#EBECE4] text-stone-900">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </main>
    </div>
  );
}

function LoadingCard({ message = "Loading donation request" }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8"
    >
      <span className="sr-only">{message}</span>
      <div className="animate-pulse space-y-4">
        <div className="h-3 w-28 rounded-full bg-[#E2E1D8]" />
        <div className="h-8 w-64 max-w-full rounded-lg bg-[#E2E1D8]" />
        <div className="h-4 w-80 max-w-full rounded-full bg-[#EBECE4]" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-20 rounded-2xl border border-stone-200/80 bg-[#F7F7F2]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ErrorCard({
  title,
  message,
  onRetry,
  showBack = true,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  showBack?: boolean;
}) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-red-200 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8"
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-bold tracking-tight text-stone-950">
        {title}
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
        {message}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {onRetry ? (
          <Button
            type="button"
            onClick={onRetry}
            className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        ) : null}
        {showBack ? (
          <Link
            href="/donation-requests"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 transition hover:bg-[#EBECE4]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to requests
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function DonationRequestDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");

  const { data: session, isPending, error: sessionError, refetch } = authClient.useSession();
  const user = useMemo(() => normalizeDashboardUser(session?.user), [session?.user]);

  const [state, setState] = useState<DetailState>({ status: "idle" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [donateOpen, setDonateOpen] = useState(false);

  const callbackUrl = `/donation-requests/${encodeURIComponent(id)}`;

  useEffect(() => {
    if (isPending || !id) return;

    if (!user) {
      if (sessionError) return;
      router.replace(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    if (user.status === "blocked") {
      router.replace("/account-blocked");
    }
  }, [callbackUrl, id, isPending, router, sessionError, user]);

  useEffect(() => {
    if (!id || !user || user.status === "blocked") return;

    const controller = new AbortController();

    async function load() {
      setState({ status: "loading" });

      try {
        const response = await fetch(
          `/api/donation-requests/${encodeURIComponent(id)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const body = (await response.json().catch(() => null)) as {
          request?: DonationRequest;
          error?: string;
        } | null;

        if (controller.signal.aborted) return;

        if (response.status === 401) {
          router.replace(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
          return;
        }

        if (response.status === 404) {
          setState({
            status: "error",
            notFound: true,
            message: body?.error || "This donation request could not be found.",
          });
          return;
        }

        if (!response.ok || !body?.request) {
          setState({
            status: "error",
            notFound: false,
            message:
              body?.error ||
              "Please check your connection and try again.",
          });
          return;
        }

        setState({ status: "ready", request: body.request });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setState({
          status: "error",
          notFound: false,
          message: "Please check your connection and try again.",
        });
      }
    }

    void load();
    return () => controller.abort();
  }, [callbackUrl, id, refreshKey, router, user]);

  const retry = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  if (!id) {
    return (
      <PageFrame>
        <ErrorCard
          title="Invalid donation request"
          message="The donation request link is missing an identifier."
          showBack
        />
      </PageFrame>
    );
  }

  if (isPending) {
    return (
      <PageFrame>
        <LoadingCard message="Checking your session" />
      </PageFrame>
    );
  }

  if (!user) {
    if (sessionError) {
      return (
        <PageFrame>
          <ErrorCard
            title="We couldn't verify your session"
            message="Please retry, or sign in again to view this private donation request."
            onRetry={() => refetch()}
            showBack
          />
        </PageFrame>
      );
    }

    return (
      <PageFrame>
        <LoadingCard message="Redirecting to sign in" />
      </PageFrame>
    );
  }

  if (user.status === "blocked") {
    return (
      <PageFrame>
        <LoadingCard message="Redirecting to account status" />
      </PageFrame>
    );
  }

  if (state.status === "idle" || state.status === "loading") {
    return (
      <PageFrame>
        <LoadingCard />
      </PageFrame>
    );
  }

  if (state.status === "error") {
    return (
      <PageFrame>
        <ErrorCard
          title={
            state.notFound
              ? "Donation request not found"
              : "We couldn't load this donation request"
          }
          message={state.message}
          onRetry={state.notFound ? undefined : retry}
          showBack
        />
      </PageFrame>
    );
  }

  const { request } = state;
  const requestIsInProgress = request.status === "inprogress";
  const normalizedRequesterEmail = (request.requesterEmail ?? "")
    .trim()
    .toLowerCase();
  const isOwnRequest =
    request.requesterId === user.id ||
    (user.email.length > 0 &&
      normalizedRequesterEmail === user.email.trim().toLowerCase());
  const canDonate = request.status === "pending" && !isOwnRequest;

  return (
    <PageFrame>
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-stone-600 transition hover:text-red-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to donation requests
      </Link>

      <article className="mt-5 overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
        <header className="relative overflow-hidden border-b border-stone-200/80 bg-[#F7F7F2] px-6 py-6 sm:px-8 sm:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-[#EBECE4]"
          />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
                Donation request details
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">
                {request.recipientName}
              </h1>
              <p className="mt-2 text-sm text-stone-600">
                {displayText(request.recipientUpazila)},{" "}
                {displayText(request.recipientDistrict)}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <BloodGroupBadge bloodGroup={request.bloodGroup} />
              <StatusBadge status={request.status} />
            </div>
          </div>
        </header>

        <div className="p-6 sm:p-8">
          <dl className="grid gap-3 sm:grid-cols-2">
            <DetailItem icon={UserRound} label="Recipient Name">
              {displayText(request.recipientName)}
            </DetailItem>
            <DetailItem icon={MapPin} label="Recipient Location">
              {displayText(request.recipientUpazila)},{" "}
              {displayText(request.recipientDistrict)}
            </DetailItem>
            <DetailItem icon={Building2} label="Hospital">
              {displayText(request.hospitalName)}
            </DetailItem>
            <DetailItem icon={MapPin} label="Full Address" className="sm:col-span-2">
              {displayText(request.fullAddress)}
            </DetailItem>
            <DetailItem icon={CalendarDays} label="Donation Date">
              {formatDonationDate(request.donationDate)}
            </DetailItem>
            <DetailItem icon={Clock3} label="Donation Time">
              {formatDonationTime(request.donationTime)}
            </DetailItem>
            <DetailItem icon={UserRound} label="Requester">
              {displayText(request.requesterName)}
            </DetailItem>
            <DetailItem icon={Mail} label="Requester Email">
              {request.requesterEmail ? (
                <a
                  href={`mailto:${request.requesterEmail}`}
                  className="text-red-700 break-all hover:underline"
                >
                  {request.requesterEmail}
                </a>
              ) : (
                <span className="text-stone-500">—</span>
              )}
            </DetailItem>
            <DetailItem
              icon={MessageSquareText}
              label="Request Message"
              className="sm:col-span-2"
            >
              <span className="whitespace-pre-wrap">
                {displayText(request.requestMessage)}
              </span>
            </DetailItem>
            {requestIsInProgress ? (
              <DetailItem
                icon={UserRound}
                label="Assigned Donor"
                className="sm:col-span-2"
              >
                {request.donorName || request.donorEmail ? (
                  <span className="block">
                    <span className="block">
                      {request.donorName ?? "Assigned donor"}
                    </span>
                    {request.donorEmail ? (
                      <a
                        href={`mailto:${request.donorEmail}`}
                        className="mt-0.5 block text-xs text-red-700 hover:underline"
                      >
                        {request.donorEmail}
                      </a>
                    ) : null}
                  </span>
                ) : (
                  <span className="text-stone-500">Awaiting donor details</span>
                )}
              </DetailItem>
            ) : null}
          </dl>

          {canDonate ? (
            <div className="mt-6 flex justify-end border-t border-stone-200/80 pt-5">
              <Button
                type="button"
                onClick={() => setDonateOpen(true)}
                className="h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-[0_10px_20px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700"
              >
                <Heart className="size-4" aria-hidden="true" />
                Donate Now
              </Button>
            </div>
          ) : null}
        </div>
      </article>

      {donateOpen && canDonate ? (
        <DonationRequestDonateDialog
          key={request.id}
          request={request}
          donorName={user.name}
          donorEmail={user.email}
          onClose={() => setDonateOpen(false)}
          onDonated={(updated) => {
            setState({
              status: "ready",
              request: { ...request, ...updated },
            });
            setDonateOpen(false);
          }}
        />
      ) : null}
    </PageFrame>
  );
}

/**
 * Reads URL data via `useParams()` and renders the shared Navbar (which reads
 * `usePathname()`), so the route needs a Suspense boundary under Cache
 * Components to avoid blocking-route validation errors on this dynamic path.
 */
export default function DonationRequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#EBECE4] text-stone-900">
          <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <LoadingCard message="Loading donation request" />
          </main>
        </div>
      }
    >
      <DonationRequestDetailsContent />
    </Suspense>
  );
}
