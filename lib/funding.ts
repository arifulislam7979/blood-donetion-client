export const FUNDING_PRESETS_USD = [5, 10, 25, 50] as const;
export const MIN_FUNDING_USD = 1;
export const MAX_FUNDING_USD = 10000;

export type Funding = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: string;
  /** ISO timestamp for when the verified funding was saved. */
  createdAt: string;
};

export type FundingListResponse = {
  fundings: Funding[];
  totalAmount: number;
};

export function formatFundingAmount(
  amount: number,
  currency = "usd",
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency || "usd").toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `$${safeAmount.toFixed(2)}`;
  }
}

export function formatFundingDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
