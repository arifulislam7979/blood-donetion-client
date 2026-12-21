"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { DEFAULT_PAGE_SIZE, type PaginationMeta } from "@/lib/pagination";
import type {
  AccountStatusFilter,
  AdminUser,
  AdminUserListResponse,
} from "@/lib/users";

export type UsersListState =
  | { status: "loading" }
  | { status: "ready"; users: AdminUser[]; pagination: PaginationMeta }
  | { status: "error"; message: string };

type FetchResult =
  | { ok: true; users: AdminUser[]; pagination: PaginationMeta }
  | { ok: false; message: string };

async function fetchUsersPage(options: {
  status: AccountStatusFilter;
  page: number;
  limit: number;
  signal: AbortSignal;
}): Promise<FetchResult> {
  const params = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });
  if (options.status !== "all") {
    params.set("status", options.status);
  }

  try {
    const response = await apiFetch(
      `/users?${params.toString()}`,
      {
        credentials: "include",
        cache: "no-store",
        signal: options.signal,
      },
    );
    const body = (await response.json().catch(() => null)) as {
      data?: Partial<AdminUserListResponse>;
      message?: string;
    } | null;
    const data = body?.data;

    if (
      !response.ok ||
      !data ||
      !Array.isArray(data.users) ||
      !data.pagination
    ) {
      return {
        ok: false,
        message: body?.message || "Please check your connection and try again.",
      };
    }

    return {
      ok: true,
      users: data.users,
      pagination: data.pagination,
    };
  } catch {
    return {
      ok: false,
      message: "Please check your connection and try again.",
    };
  }
}

export function useUsersList(limit = DEFAULT_PAGE_SIZE) {
  const [statusFilter, setStatusFilter] =
    useState<AccountStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [state, setState] = useState<UsersListState>({ status: "loading" });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    void fetchUsersPage({
      status: statusFilter,
      page,
      limit,
      signal: controller.signal,
    }).then((result) => {
      if (controller.signal.aborted) return;

      if (!result.ok) {
        setState({ status: "error", message: result.message });
        return;
      }

      const { pagination } = result;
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

      setState({ status: "ready", users: result.users, pagination });
    });

    return () => controller.abort();
  }, [limit, page, refreshKey, statusFilter]);

  const changeStatusFilter = useCallback(
    (next: AccountStatusFilter) => {
      if (next === statusFilter) return;
      setState({ status: "loading" });
      setStatusFilter(next);
      setPage(1);
    },
    [statusFilter],
  );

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
