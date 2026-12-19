export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export type PaginationMeta = {
  page: number;
  limit: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export function buildPaginationMeta(
  page: number,
  pageSize: number,
  total: number,
): PaginationMeta {
  return {
    page,
    limit: pageSize,
    pageSize,
    total,
    totalPages: total > 0 ? Math.ceil(total / pageSize) : 0,
  };
}

export type PaginationParseResult =
  | { ok: true; page: number; pageSize: number }
  | { ok: false; error: string };

function parseWholeNumber(value: string): number {
  return /^\d+$/.test(value) ? Number(value) : Number.NaN;
}

export function parsePaginationParams(
  searchParams: URLSearchParams,
  defaultPageSize = DEFAULT_PAGE_SIZE,
): PaginationParseResult {
  const pageParam = searchParams.get("page");
  const pageSizeParam =
    searchParams.get("limit") ?? searchParams.get("pageSize");

  const page =
    pageParam === null || pageParam === "" ? 1 : parseWholeNumber(pageParam);
  if (!Number.isInteger(page) || page < 1) {
    return { ok: false, error: "Page must be a positive whole number." };
  }

  const pageSize =
    pageSizeParam === null || pageSizeParam === ""
      ? defaultPageSize
      : parseWholeNumber(pageSizeParam);
  if (
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > MAX_PAGE_SIZE
  ) {
    return {
      ok: false,
      error: `Page size must be a whole number between 1 and ${MAX_PAGE_SIZE}.`,
    };
  }

  return { ok: true, page, pageSize };
}
