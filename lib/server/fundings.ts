import { apiUrl } from "@/lib/api";

type FundingApiResponse = {
  data?: unknown;
  fundings?: unknown;
  totalAmount?: unknown;
  message?: string;
  error?: string;
};

function readNumericTotal(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function sumAmountsFromList(value: unknown): number | null {
  if (!Array.isArray(value)) return null;

  const total = value.reduce<number>((sum, item) => {
    if (!item || typeof item !== "object") return sum;
    const amount = (item as Record<string, unknown>).amount;
    return typeof amount === "number" && Number.isFinite(amount)
      ? sum + amount
      : sum;
  }, 0);

  return Math.round(total * 100) / 100;
}

/**
 * Reads the verified funding total from the Express `/api/v1/fundings`
 * endpoint, forwarding the signed-in user's cookies for authentication.
 */
export async function fetchFundingTotalFromApi(
  cookieHeader: string | null,
): Promise<number> {
  const headers = new Headers({ Accept: "application/json" });
  if (cookieHeader) headers.set("cookie", cookieHeader);

  const response = await fetch(apiUrl("/fundings"), {
    method: "GET",
    headers,
    cache: "no-store",
  });

  const body = (await response.json().catch(() => null)) as
    | FundingApiResponse
    | null;

  if (!response.ok || !body) {
    throw new Error(
      body?.message ||
        body?.error ||
        "Unable to load the funding total from the API.",
    );
  }

  const topLevelTotal = readNumericTotal(body.totalAmount);
  if (topLevelTotal !== null) return Math.max(0, topLevelTotal);

  if (body.data && typeof body.data === "object" && !Array.isArray(body.data)) {
    const nested = body.data as Record<string, unknown>;
    const nestedTotal = readNumericTotal(nested.totalAmount);
    if (nestedTotal !== null) return Math.max(0, nestedTotal);

    const nestedSum = sumAmountsFromList(nested.fundings);
    if (nestedSum !== null) return Math.max(0, nestedSum);
  }

  const directSum = sumAmountsFromList(body.fundings);
  if (directSum !== null) return Math.max(0, directSum);

  const dataSum = sumAmountsFromList(body.data);
  if (dataSum !== null) return Math.max(0, dataSum);

  return 0;
}
