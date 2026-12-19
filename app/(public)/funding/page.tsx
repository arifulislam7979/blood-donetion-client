"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  HandCoins,
  HeartHandshake,
  Info,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { PaginationControls } from "@/components/dashboard/pagination-controls";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDashboardSession } from "@/hooks/use-dashboard-session";
import { apiUrl } from "@/lib/api";
import { getInitials } from "@/lib/dashboard-user";
import {
  FUNDING_PRESETS_USD,
  MAX_FUNDING_USD,
  MIN_FUNDING_USD,
  formatFundingAmount,
  formatFundingDate,
  type Funding,
} from "@/lib/funding";
import {
  buildPaginationMeta,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from "@/lib/pagination";

const FALLBACK_PAGINATION = buildPaginationMeta(1, DEFAULT_PAGE_SIZE, 0);

type FundingListState =
  | { status: "loading" }
  | {
      status: "ready";
      fundings: Funding[];
      totalAmount: number;
      pagination: PaginationMeta;
    }
  | { status: "error"; message: string };

type Notice = {
  tone: "success" | "error" | "info";
  message: string;
};

type ApiBody = {
  success?: boolean;
  message?: string;
  error?: string;
  url?: string;
  data?: unknown;
  funding?: unknown;
  fundings?: unknown;
  totalAmount?: unknown;
  pagination?: unknown;
};

function parseFunding(value: unknown): Funding | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const item = value as Record<string, unknown>;
  const rawId = typeof item.id === "string" ? item.id : "";
  const rawObjectId = typeof item._id === "string" ? item._id : "";
  const userName =
    typeof item.userName === "string" && item.userName.trim()
      ? item.userName
      : "BloodBridge supporter";
  const amountValue =
    typeof item.amount === "number" ? item.amount : Number(item.amount);
  if (!Number.isFinite(amountValue) || amountValue <= 0) return null;

  const createdAt =
    typeof item.createdAt === "string" ? item.createdAt : "";

  return {
    id: rawId || rawObjectId || `${userName}-${createdAt}-${amountValue}`,
    userId: typeof item.userId === "string" ? item.userId : "",
    userName,
    userEmail: typeof item.userEmail === "string" ? item.userEmail : "",
    amount: amountValue,
    currency: typeof item.currency === "string" ? item.currency : "usd",
    stripeSessionId:
      typeof item.stripeSessionId === "string" ? item.stripeSessionId : "",
    status: typeof item.status === "string" ? item.status : "paid",
    createdAt,
  };
}

function parsePaginationMeta(
  value: unknown,
  page: number,
  fallbackTotal: number,
): PaginationMeta {
  const fallback = buildPaginationMeta(page, DEFAULT_PAGE_SIZE, fallbackTotal);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return fallback;
  }

  const meta = value as Record<string, unknown>;
  const metaPage =
    typeof meta.page === "number" && Number.isInteger(meta.page) && meta.page > 0
      ? meta.page
      : fallback.page;
  const limit =
    typeof meta.limit === "number" && Number.isInteger(meta.limit) && meta.limit > 0
      ? meta.limit
      : fallback.limit;
  const pageSize =
    typeof meta.pageSize === "number" &&
    Number.isInteger(meta.pageSize) &&
    meta.pageSize > 0
      ? meta.pageSize
      : limit;
  const total =
    typeof meta.total === "number" && Number.isFinite(meta.total)
      ? meta.total
      : fallback.total;
  const totalPages =
    typeof meta.totalPages === "number" && Number.isFinite(meta.totalPages)
      ? meta.totalPages
      : total > 0
        ? Math.ceil(total / pageSize)
        : 0;

  return { page: metaPage, limit, pageSize, total, totalPages };
}

function normalizeFundingList(
  body: ApiBody | null,
  page: number,
): {
  fundings: Funding[];
  totalAmount: number;
  pagination: PaginationMeta;
} | null {
  if (!body) return null;

  const rawList = Array.isArray(body.fundings)
    ? body.fundings
    : Array.isArray(body.data)
      ? body.data
      : null;
  if (!rawList) return null;

  const fundings = rawList
    .map(parseFunding)
    .filter((funding): funding is Funding => funding !== null);

  const summed =
    Math.round(
      fundings.reduce(
        (sum, funding) =>
          sum + (Number.isFinite(funding.amount) ? funding.amount : 0),
        0,
      ) * 100,
    ) / 100;
  const totalAmount =
    typeof body.totalAmount === "number" && Number.isFinite(body.totalAmount)
      ? body.totalAmount
      : summed;
  const pagination = parsePaginationMeta(body.pagination, page, fundings.length);

  return { fundings, totalAmount, pagination };
}

function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[#EBECE4] text-stone-900">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </main>
    </div>
  );
}

function GateLoading({ message }: { message: string }) {
  return (
    <PageFrame>
      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8"
      >
        <span className="sr-only">{message}</span>
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-28 rounded-full bg-[#E2E1D8]" />
          <div className="h-8 w-56 max-w-full rounded-lg bg-[#E2E1D8]" />
          <div className="h-4 w-96 max-w-full rounded-full bg-[#EBECE4]" />
          <div className="mt-6 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-14 rounded-2xl border border-stone-200/80 bg-[#F7F7F2]"
              />
            ))}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}

function GateError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <PageFrame>
      <div
        role="alert"
        className="rounded-3xl border border-red-200 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8"
      >
        <span className="flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight text-stone-950">
          We couldn&apos;t verify your session
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
          {message}
        </p>
        <Button
          type="button"
          onClick={onRetry}
          className="mt-6 h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </PageFrame>
  );
}

function FundingTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading funding history"
      className="space-y-3 px-5 py-5 sm:px-6"
    >
      <span className="sr-only">Loading funding history</span>
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-14 animate-pulse rounded-2xl border border-stone-200/80 bg-[#F7F7F2]"
        />
      ))}
    </div>
  );
}

function NoticeBanner({ notice }: { notice: Notice }) {
  const styles =
    notice.tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : notice.tone === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-amber-200 bg-amber-50 text-amber-800";
  const Icon =
    notice.tone === "success"
      ? CheckCircle2
      : notice.tone === "error"
        ? AlertTriangle
        : Info;

  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      className={`mt-6 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${styles}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{notice.message}</span>
    </div>
  );
}

function GiveFundDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [amount, setAmount] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const numericAmount = Number(amount);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < MIN_FUNDING_USD ||
      numericAmount > MAX_FUNDING_USD
    ) {
      setError(
        `Enter an amount between $${MIN_FUNDING_USD.toLocaleString("en-US")} and $${MAX_FUNDING_USD.toLocaleString("en-US")}.`,
      );
      return;
    }

    const roundedAmount = Math.round(numericAmount * 100) / 100;

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(
        apiUrl("/fundings/create-checkout-session"),
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: roundedAmount }),
        },
      );
      const body = (await response.json().catch(() => null)) as
        | ApiBody
        | null;
      const nestedData =
        body?.data && typeof body.data === "object" && !Array.isArray(body.data)
          ? (body.data as { url?: unknown })
          : null;
      const checkoutUrl =
        typeof body?.url === "string"
          ? body.url
          : typeof nestedData?.url === "string"
            ? nestedData.url
            : null;

      if (!response.ok || !checkoutUrl) {
        setError(
          body?.message ||
            body?.error ||
            "We couldn't start the payment. Please check your connection and try again.",
        );
        setIsSubmitting(false);
        return;
      }

      window.location.assign(checkoutUrl);
    } catch {
      setError(
        "We couldn't start the payment. Please check your connection and try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting) return;
        setError(null);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto rounded-3xl border-stone-200 p-6 sm:max-w-md">
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
              Community fund
            </p>
            <DialogTitle className="text-xl font-bold tracking-tight text-stone-950">
              Give Fund
            </DialogTitle>
            <DialogDescription className="text-stone-600">
              Your contribution helps BloodBridge coordinate donors, requests,
              and emergency support across the network.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2.5">
            <Label htmlFor="funding-amount" className="text-stone-700">
              Contribution amount (USD)
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {FUNDING_PRESETS_USD.map((preset) => {
                const isSelected = Number(amount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setAmount(String(preset));
                      if (error) setError(null);
                    }}
                    className={`h-10 rounded-xl border text-sm font-semibold transition disabled:opacity-60 ${
                      isSelected
                        ? "border-red-600 bg-red-50 text-red-700"
                        : "border-stone-300 bg-white text-stone-700 hover:bg-[#EBECE4]"
                    }`}
                  >
                    ${preset}
                  </button>
                );
              })}
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-stone-500">
                $
              </span>
              <Input
                id="funding-amount"
                name="amount"
                type="number"
                required
                min={MIN_FUNDING_USD}
                max={MAX_FUNDING_USD}
                step="0.01"
                inputMode="decimal"
                value={amount}
                disabled={isSubmitting}
                onChange={(event) => {
                  setAmount(event.target.value);
                  if (error) setError(null);
                }}
                className="h-11 rounded-xl border-stone-300 bg-white pl-8 text-sm text-stone-900"
              />
            </div>
            <p className="text-xs text-stone-500">
              Choose a preset or enter a custom amount between $
              {MIN_FUNDING_USD.toLocaleString("en-US")} and $
              {MAX_FUNDING_USD.toLocaleString("en-US")}.
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          ) : null}

          <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-[#F7F7F2] p-3.5 text-xs leading-relaxed text-stone-600">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <span>
              You&apos;ll be redirected to Stripe secure checkout to complete
              your contribution. Your funding history updates once the payment
              is verified.
            </span>
          </div>

          <DialogFooter className="-mx-6 -mb-6 mt-1 rounded-b-3xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Redirecting...
                </>
              ) : (
                <>
                  <HeartHandshake className="size-4" aria-hidden="true" />
                  Give Fund
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FundingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const isCanceled = searchParams.get("canceled") === "true";

  const [giveFundOpen, setGiveFundOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [state, setState] = useState<FundingListState>({ status: "loading" });
  const [notice, setNotice] = useState<Notice | null>(() => {
    if (sessionId) return null;
    if (isCanceled) {
      return {
        tone: "info",
        message:
          "Payment was canceled. You can give fund whenever you're ready.",
      };
    }
    return null;
  });
  const processedSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (isCanceled && !sessionId) {
      router.replace("/funding", { scroll: false });
    }
  }, [isCanceled, router, sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    if (processedSessionRef.current === sessionId) return;
    processedSessionRef.current = sessionId;

    const controller = new AbortController();
    let cancelled = false;

    async function confirmPayment() {
      try {
        const response = await fetch(apiUrl("/fundings/confirm"), {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
          signal: controller.signal,
        });
        const body = (await response.json().catch(() => null)) as
          | ApiBody
          | null;

        if (cancelled) return;

        if (!response.ok) {
          setNotice({
            tone: "error",
            message:
              body?.message ||
              body?.error ||
              "We couldn't verify that payment. If money left your account, please contact support.",
          });
          return;
        }

        const confirmed = parseFunding(body?.funding ?? body?.data);
        setNotice({
          tone: "success",
          message: confirmed
            ? `Thank you! Your ${formatFundingAmount(confirmed.amount, confirmed.currency)} contribution was verified and added to the fund.`
            : "Thank you! Your contribution was verified and added to the fund.",
        });
        setPage(1);
        setRefreshKey((key) => key + 1);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (cancelled) return;
        setNotice({
          tone: "error",
          message:
            "We couldn't verify that payment. Please check your connection and try again.",
        });
      } finally {
        if (!cancelled) {
          router.replace("/funding", { scroll: false });
        }
      }
    }

    void confirmPayment();

    return () => {
      cancelled = true;
      controller.abort();
      if (processedSessionRef.current === sessionId) {
        processedSessionRef.current = null;
      }
    };
  }, [router, sessionId]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          apiUrl(`/fundings?page=${page}&limit=${DEFAULT_PAGE_SIZE}`),
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: controller.signal,
          },
        );
        const body = (await response.json().catch(() => null)) as
          | ApiBody
          | null;

        if (controller.signal.aborted) return;

        const normalized = response.ok ? normalizeFundingList(body, page) : null;
        if (!normalized) {
          setState({
            status: "error",
            message:
              body?.message ||
              body?.error ||
              "Please check your connection and try again.",
          });
          return;
        }

        const { pagination } = normalized;
        if (pagination.total <= 10 && page !== 1) {
          setState({ status: "loading" });
          setPage(1);
          return;
        }
        if (
          pagination.total > 10 &&
          page > Math.max(1, pagination.totalPages)
        ) {
          setState({ status: "loading" });
          setPage(Math.max(1, pagination.totalPages));
          return;
        }

        setState({
          status: "ready",
          fundings: normalized.fundings,
          totalAmount: normalized.totalAmount,
          pagination: normalized.pagination,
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
    setState({ status: "loading" });
    setRefreshKey((key) => key + 1);
  }, []);

  const changePage = useCallback(
    (nextPage: number) => {
      if (nextPage < 1) return;
      if (state.status === "ready") {
        if (state.pagination.total <= 10) return;
        if (nextPage > Math.max(1, state.pagination.totalPages)) return;
      }
      setState({ status: "loading" });
      setPage(nextPage);
    },
    [state],
  );

  return (
    <>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-red-700 shadow-xs">
            <HandCoins className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
            <span>Community fund</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Funding
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Support the BloodBridge community fund and see every verified
            contribution that keeps the network running.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setGiveFundOpen(true)}
          className="h-11 w-fit shrink-0 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-red-700"
        >
          <HandCoins className="size-4" aria-hidden="true" />
          Give Fund
        </Button>
      </header>

      {notice ? <NoticeBanner notice={notice} /> : null}

      {state.status === "ready" ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <HandCoins className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-2xl font-bold tracking-tight text-stone-950 tabular-nums">
              {formatFundingAmount(state.totalAmount)}
            </p>
            <h2 className="mt-1 text-sm font-semibold text-stone-900">
              Total received
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Verified paid contributions only
            </p>
          </article>

          <article className="rounded-2xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <UsersRound className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-2xl font-bold tracking-tight text-stone-950 tabular-nums">
              {state.pagination.total.toLocaleString("en-US")}
            </p>
            <h2 className="mt-1 text-sm font-semibold text-stone-900">
              Contributions
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Completed funding entries
            </p>
          </article>
        </div>
      ) : null}

      <section className="mt-8 overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
        <div className="flex flex-col gap-2 border-b border-stone-200/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
              Transparency
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
              Funding History
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-stone-600">
              Every paid contribution is listed with the supporter name, amount
              and date.
            </p>
          </div>
          {state.status === "ready" ? (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-stone-300 bg-[#F7F7F2] px-3 py-1 text-xs font-semibold text-stone-700">
              {state.pagination.total}{" "}
              {state.pagination.total === 1 ? "entry" : "entries"}
            </span>
          ) : null}
        </div>

        {state.status === "loading" ? <FundingTableSkeleton /> : null}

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
                  We couldn&apos;t load the funding history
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

        {state.status === "ready" && state.fundings.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center sm:px-6">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-700">
              <HandCoins className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
              No fundings yet
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
              Be the first to support the BloodBridge community fund. Your
              verified contribution will appear here.
            </p>
            <Button
              type="button"
              onClick={() => setGiveFundOpen(true)}
              className="mt-5 h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
            >
              <HeartHandshake className="size-4" aria-hidden="true" />
              Give Fund
            </Button>
          </div>
        ) : null}

        {state.status === "ready" && state.fundings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <caption className="sr-only">Funding history</caption>
              <thead>
                <tr className="border-b border-stone-200 bg-[#F7F7F2]">
                  {["User Name", "Amount", "Funding Date"].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-5 py-3 text-[10px] leading-tight font-semibold tracking-[0.08em] text-stone-500 uppercase first:pl-6 last:pr-6"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.fundings.map((funding) => (
                  <tr
                    key={funding.id}
                    className="border-b border-stone-200/80 transition-colors last:border-b-0 hover:bg-[#F7F7F2]/70"
                  >
                    <td className="px-5 py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E2E1D8] text-xs font-semibold text-stone-800">
                          {getInitials(funding.userName)}
                        </span>
                        <span className="font-semibold text-stone-950">
                          {funding.userName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-bold whitespace-nowrap text-emerald-700 tabular-nums">
                        {formatFundingAmount(funding.amount, funding.currency)}
                      </span>
                    </td>
                    <td className="px-5 py-4 pr-6 text-sm whitespace-nowrap text-stone-700">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays
                          className="size-3.5 text-stone-400"
                          aria-hidden="true"
                        />
                        {formatFundingDate(funding.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        <PaginationControls
          pagination={
            state.status === "ready" ? state.pagination : FALLBACK_PAGINATION
          }
          onPageChange={changePage}
          itemLabel="contributions"
          disabled={state.status !== "ready"}
        />
      </section>

      <GiveFundDialog open={giveFundOpen} onOpenChange={setGiveFundOpen} />
    </>
  );
}

export default function FundingPage() {
  const router = useRouter();
  const { user, isPending, error, refetch } = useDashboardSession({
    redirectToLogin: false,
    redirectBlocked: false,
  });

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      if (error) return;
      router.replace(`/login?callbackUrl=${encodeURIComponent("/funding")}`);
      return;
    }

    if (user.status === "blocked") {
      router.replace("/account-blocked");
    }
  }, [error, isPending, router, user]);

  if (isPending) {
    return <GateLoading message="Checking your session" />;
  }

  if (!user) {
    if (error) {
      return (
        <GateError
          message="Please retry, or sign in again to view the community fund."
          onRetry={() => refetch()}
        />
      );
    }

    return <GateLoading message="Redirecting to sign in" />;
  }

  if (user.status === "blocked") {
    return <GateLoading message="Redirecting to account status" />;
  }

  return (
    <PageFrame>
      <Suspense fallback={<GateLoading message="Loading the community fund" />}>
        <FundingContent />
      </Suspense>
    </PageFrame>
  );
}
