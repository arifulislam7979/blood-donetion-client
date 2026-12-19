import type { PaginationMeta } from "./pagination";

export const FUNDING_PRESETS_TAKA = [100, 500, 1000, 2500] as const;
export const MIN_FUNDING_TAKA = 10;
export const MAX_FUNDING_TAKA = 100000;

export type Funding = {
  id: string;
  userName: string;
  amountPoisha: number;
  /** ISO timestamp for when the contribution was paid. */
  date: string;
};

export type FundingListResponse = {
  fundings: Funding[];
  pagination: PaginationMeta;
  totalPaidPoisha: number;
};

export function formatFundingDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
