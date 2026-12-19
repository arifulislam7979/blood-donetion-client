"use client";

import { useCallback, useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import type {
  DonationRequest,
  DonationRequestListResponse,
  DonationRequestStatusFilter,
} from "@/lib/donation-requests";
import { DEFAULT_PAGE_SIZE, type PaginationMeta } from "@/lib/pagination";

export type DonationRequestListState =
  | { status: "loading" }
  | { status: "ready"; requests: DonationRequest[]; pagination: PaginationMeta }
  | { status: "error"; message: string };

type FetchResult =
  | { ok: true; requests: DonationRequest[]; pagination: PaginationMeta }
  | { ok: false; message: string };

async function fetchDonationRequestsPage(options: {
  status: DonationRequestStatusFilter;
  page: number;
  pageSize: number;
  signal: AbortSignal;
}): Promise<FetchResult> {
  const params = new URLSearchParams({
    page: String(options.page),
    pageSize: String(options.pageSize),
  });
  if (options.status !== "all") {
    params.set("status", options.status);
  }

  try {
    const response = await fetch(
      apiUrl(`/donation-requests?${params.toString()}`),
      {
        credentials: "include",
        cache: "no-store",
        signal: options.signal,
      },
    );
    const body = (await response.json().catch(() => null)) as {
      data?: Partial<DonationRequestListResponse>;
      message?: string;
    } | null;
    const data = body?.data;

    if (
      !response.ok ||
      !data ||
      !Array.isArray(data.requests) ||
      !data.pagination
    ) {
      return {
        ok: false,
        message: body?.message || "Please check your connection and try again.",
      };
    }

    return {
      ok: true,
      requests: data.requests,
      pagination: data.pagination,
    };
  } catch {
    return {
      ok: false,
      message: "Please check your connection and try again.",
    };
  }
}

export function useDonationRequestList(pageSize = DEFAULT_PAGE_SIZE) {
  const [statusFilter, setStatusFilter] =
    useState<DonationRequestStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [state, setState] = useState<DonationRequestListState>({
    status: "loading",
  });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    void fetchDonationRequestsPage({
      status: statusFilter,
      page,
      pageSize,
      signal: controller.signal,
    }).then((result) => {
      if (controller.signal.aborted) return;

      if (!result.ok) {
        setState({ status: "error", message: result.message });
        return;
      }

      const { pagination } = result;
      if (pagination.total > 0 && page > pagination.totalPages) {
        setState({ status: "loading" });
        setPage(pagination.totalPages);
        return;
      }

      setState({
        status: "ready",
        requests: result.requests,
        pagination,
      });
    });

    return () => controller.abort();
  }, [page, pageSize, refreshKey, statusFilter]);

  const changeStatusFilter = useCallback(
    (next: DonationRequestStatusFilter) => {
      if (next === statusFilter) return;
      setState({ status: "loading" });
      setStatusFilter(next);
      setPage(1);
    },
    [statusFilter],
  );

  const changePage = useCallback((nextPage: number) => {
    if (nextPage < 1) return;
    setState({ status: "loading" });
    setPage(nextPage);
  }, []);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setRefreshKey((key) => key + 1);
  }, []);

  const refresh = useCallback(() => {
    setState({ status: "loading" });
    setRefreshKey((key) => key + 1);
  }, []);

  return {
    statusFilter,
    page,
    state,
    changeStatusFilter,
    changePage,
    retry,
    refresh,
  };
}
