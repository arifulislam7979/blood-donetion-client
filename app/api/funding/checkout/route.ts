import { MAX_FUNDING_TAKA, MIN_FUNDING_TAKA } from "@/lib/funding";
import { apiError, requireActiveApiUser } from "@/lib/server/api-auth";
import {
  createFundingContribution,
  getAppOrigin,
} from "@/lib/server/fundings";

export async function POST(request: Request) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError("Invalid request body.", 400);
  }

  const rawAmount = (body as Record<string, unknown>).amountTaka;
  const amountTaka =
    typeof rawAmount === "number"
      ? rawAmount
      : typeof rawAmount === "string" && rawAmount.trim() !== ""
        ? Number(rawAmount)
        : Number.NaN;

  if (
    !Number.isFinite(amountTaka) ||
    amountTaka < MIN_FUNDING_TAKA ||
    amountTaka > MAX_FUNDING_TAKA
  ) {
    return apiError(
      `Contribution amount must be between ৳${MIN_FUNDING_TAKA} and ৳${MAX_FUNDING_TAKA.toLocaleString("en-US")}.`,
      400,
    );
  }

  const amountPoisha = Math.round(amountTaka * 100);

  try {
    const result = await createFundingContribution({
      user: authResult.user,
      amountPoisha,
      origin: getAppOrigin(request),
    });

    if (!result.ok) {
      return apiError(result.message, result.status);
    }

    return Response.json({ url: result.redirectUrl });
  } catch {
    return apiError("We couldn't start the payment right now.", 500);
  }
}
