import { ObjectId, type Filter } from "mongodb";
import type { DashboardUser } from "@/lib/dashboard-user";
import type { Funding, FundingListResponse } from "@/lib/funding";
import { buildPaginationMeta } from "@/lib/pagination";
import { getDb } from "./mongodb";

export const FUNDINGS_COLLECTION = "fundings";

type FundingDocument = {
  _id: ObjectId;
  userId?: string;
  userName?: string;
  name?: string;
  donorName?: string;
  userEmail?: string;
  amountPoisha?: number;
  currency?: string;
  status?: string;
  gateway?: string;
  transactionId?: string;
  gatewaySessionKey?: string;
  gatewayValidationId?: string;
  gatewayBankTransactionId?: string;
  gatewayValidationStatus?: string;
  gatewayMessage?: string;
  paidAt?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

type LegacyUserNameDocument = {
  _id: ObjectId | string;
  name?: string;
};

function collection() {
  return getDb().collection<FundingDocument>(FUNDINGS_COLLECTION);
}

function readOptionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toIsoString(value: Date | string | undefined): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date(0).toISOString();
}

function getDirectFundingName(doc: FundingDocument): string | null {
  return (
    readOptionalString(doc.userName) ??
    readOptionalString(doc.name) ??
    readOptionalString(doc.donorName)
  );
}

async function resolveFallbackNames(
  docs: FundingDocument[],
): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  const missingUserIds = Array.from(
    new Set(
      docs
        .filter((doc) => !getDirectFundingName(doc) && readOptionalString(doc.userId))
        .map((doc) => doc.userId as string),
    ),
  );

  if (missingUserIds.length === 0) return names;

  const candidateIds: (ObjectId | string)[] = [];
  for (const userId of missingUserIds) {
    if (/^[a-f\d]{24}$/i.test(userId)) {
      candidateIds.push(new ObjectId(userId));
    }
    candidateIds.push(userId);
  }

  const users = await getDb()
    .collection<LegacyUserNameDocument>("user")
    .find(
      { _id: { $in: candidateIds } },
      { projection: { name: 1 } },
    )
    .toArray();

  for (const user of users) {
    const name = readOptionalString(user.name);
    if (name) names.set(String(user._id), name);
  }

  return names;
}

function mapFunding(
  doc: FundingDocument,
  fallbackNames: Map<string, string>,
): Funding {
  const fallbackName = doc.userId ? fallbackNames.get(doc.userId) : undefined;

  return {
    id: String(doc._id),
    userName:
      getDirectFundingName(doc) ?? fallbackName ?? "BloodBridge supporter",
    amountPoisha:
      typeof doc.amountPoisha === "number" && Number.isFinite(doc.amountPoisha)
        ? Math.max(0, Math.round(doc.amountPoisha))
        : 0,
    date: toIsoString(doc.paidAt ?? doc.createdAt),
  };
}

export async function listPaidFundings(options: {
  page: number;
  pageSize: number;
}): Promise<FundingListResponse> {
  const filter: Filter<FundingDocument> = { status: "paid" };
  const skip = (options.page - 1) * options.pageSize;

  const [total, docs, totals] = await Promise.all([
    collection().countDocuments(filter),
    collection()
      .find(filter, {
        projection: {
          userId: 1,
          userName: 1,
          name: 1,
          donorName: 1,
          amountPoisha: 1,
          paidAt: 1,
          createdAt: 1,
        },
      })
      .sort({ paidAt: -1, createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(options.pageSize)
      .toArray(),
    collection()
      .aggregate<{ total: number }>([
        { $match: filter },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amountPoisha", 0] } },
          },
        },
      ])
      .toArray(),
  ]);

  const fallbackNames = await resolveFallbackNames(docs);
  const totalValue = totals[0]?.total;
  const totalPaidPoisha =
    typeof totalValue === "number" && Number.isFinite(totalValue)
      ? Math.max(0, Math.round(totalValue))
      : 0;

  return {
    fundings: docs.map((doc) => mapFunding(doc, fallbackNames)),
    pagination: buildPaginationMeta(options.page, options.pageSize, total),
    totalPaidPoisha,
  };
}

type SslcommerzConfig = {
  storeId: string;
  storePassword: string;
  baseUrl: string;
};

function getSslcommerzConfig(): SslcommerzConfig | null {
  const storeId = process.env.SSLCOMMERZ_STORE_ID?.trim();
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD?.trim();

  if (!storeId || !storePassword) return null;

  const sandbox = process.env.SSLCOMMERZ_IS_SANDBOX !== "false";

  return {
    storeId,
    storePassword,
    baseUrl: sandbox
      ? "https://sandbox.sslcommerz.com"
      : "https://securepay.sslcommerz.com",
  };
}

export function getAppOrigin(request: Request): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.BETTER_AUTH_URL?.trim();

  if (configured) return configured.replace(/\/+$/, "");

  return new URL(request.url).origin;
}

export type CreateFundingResult =
  | { ok: true; redirectUrl: string }
  | { ok: false; status: number; message: string };

export async function createFundingContribution(input: {
  user: DashboardUser;
  amountPoisha: number;
  origin: string;
}): Promise<CreateFundingResult> {
  const config = getSslcommerzConfig();

  if (!config) {
    return {
      ok: false,
      status: 503,
      message:
        "Online giving isn't configured yet. Add SSLCommerz store credentials to enable contributions.",
    };
  }

  const fundingId = new ObjectId();
  const transactionId = `BB${fundingId.toHexString()}`;
  const now = new Date();
  const amountTaka = (input.amountPoisha / 100).toFixed(2);

  await collection().insertOne({
    _id: fundingId,
    userId: input.user.id,
    userName: input.user.name,
    userEmail: input.user.email,
    amountPoisha: input.amountPoisha,
    currency: "BDT",
    status: "pending",
    gateway: "sslcommerz",
    transactionId,
    createdAt: now,
    updatedAt: now,
  });

  const params = new URLSearchParams({
    store_id: config.storeId,
    store_passwd: config.storePassword,
    total_amount: amountTaka,
    currency: "BDT",
    tran_id: transactionId,
    success_url: `${input.origin}/api/funding/sslcommerz/success`,
    fail_url: `${input.origin}/api/funding/sslcommerz/fail`,
    cancel_url: `${input.origin}/api/funding/sslcommerz/cancel`,
    ipn_url: `${input.origin}/api/funding/sslcommerz/ipn`,
    cus_name: input.user.name.slice(0, 50),
    cus_email: input.user.email || "donor@bloodbridge.local",
    cus_phone: "01700000000",
    cus_add1: "Dhaka",
    cus_city: "Dhaka",
    cus_country: "Bangladesh",
    shipping_method: "NO",
    product_name: "BloodBridge community fund contribution",
    product_category: "Donation",
    product_profile: "non-physical-goods",
    num_of_item: "1",
    value_a: input.user.id,
    value_b: fundingId.toHexString(),
  });

  try {
    const response = await fetch(`${config.baseUrl}/gwprocess/v4/api.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const body = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    const gatewayUrl =
      typeof body?.GatewayPageURL === "string" ? body.GatewayPageURL : "";

    if (!response.ok || !gatewayUrl || body?.status !== "SUCCESS") {
      const reason =
        typeof body?.failedreason === "string"
          ? body.failedreason
          : "The payment gateway didn't return a checkout link.";
      await collection().updateOne(
        { _id: fundingId },
        {
          $set: {
            status: "failed",
            gatewayMessage: reason,
            updatedAt: new Date(),
          },
        },
      );
      return {
        ok: false,
        status: 502,
        message: "We couldn't start the payment. Please try again.",
      };
    }

    await collection().updateOne(
      { _id: fundingId },
      {
        $set: {
          gatewaySessionKey:
            typeof body?.sessionkey === "string" ? body.sessionkey : "",
          updatedAt: new Date(),
        },
      },
    );

    return { ok: true, redirectUrl: gatewayUrl };
  } catch {
    await collection().updateOne(
      { _id: fundingId },
      {
        $set: {
          status: "failed",
          gatewayMessage: "Could not reach the payment gateway.",
          updatedAt: new Date(),
        },
      },
    );
    return {
      ok: false,
      status: 502,
      message: "We couldn't reach the payment gateway. Please try again.",
    };
  }
}

async function readGatewayPayload(
  request: Request,
): Promise<Record<string, string>> {
  const payload: Record<string, string> = {};

  for (const [key, value] of new URL(request.url).searchParams) {
    payload[key] = value;
  }

  if (request.method === "GET" || request.method === "HEAD") {
    return payload;
  }

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown> | null;
      if (body && typeof body === "object") {
        for (const [key, value] of Object.entries(body)) {
          if (typeof value === "string" || typeof value === "number") {
            payload[key] = String(value);
          }
        }
      }
      return payload;
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      for (const [key, value] of formData.entries()) {
        if (typeof value === "string") payload[key] = value;
      }
      return payload;
    }

    const text = await request.text();
    if (text) {
      for (const [key, value] of new URLSearchParams(text)) {
        payload[key] = value;
      }
    }
  } catch {
    // Ignore malformed callback payloads; required fields will be validated.
  }

  return payload;
}

async function validateSslcommerzPayment(
  config: SslcommerzConfig,
  validationId: string,
): Promise<Record<string, unknown> | null> {
  const params = new URLSearchParams({
    val_id: validationId,
    store_id: config.storeId,
    store_passwd: config.storePassword,
    format: "json",
    v: "1",
  });

  try {
    const response = await fetch(
      `${config.baseUrl}/validator/api/validationserverAPI.php?${params.toString()}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) return null;
    const body = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

export type FundingCallbackOutcome = "paid" | "failed" | "cancelled" | "invalid";

export async function handleSslcommerzCallback(
  request: Request,
  mode: "success" | "fail" | "cancel" | "ipn",
): Promise<FundingCallbackOutcome> {
  const payload = await readGatewayPayload(request);
  const transactionId = readOptionalString(payload.tran_id);

  if (!transactionId) return "invalid";

  const funding = await collection().findOne({ transactionId });
  if (!funding) return "invalid";

  if (mode === "fail" || mode === "cancel") {
    const nextStatus = mode === "fail" ? "failed" : "cancelled";
    await collection().updateOne(
      { _id: funding._id, status: "pending" },
      {
        $set: {
          status: nextStatus,
          gatewayMessage:
            readOptionalString(payload.failedreason) ??
            readOptionalString(payload.status) ??
            nextStatus,
          updatedAt: new Date(),
        },
      },
    );
    return nextStatus;
  }

  if (funding.status === "paid") return "paid";

  const validationId = readOptionalString(payload.val_id);
  if (!validationId) return "invalid";

  const config = getSslcommerzConfig();
  if (!config) return "invalid";

  const validation = await validateSslcommerzPayment(config, validationId);
  const validationStatus =
    typeof validation?.status === "string"
      ? validation.status.toUpperCase()
      : "";

  if (validationStatus !== "VALID" && validationStatus !== "VALIDATED") {
    await collection().updateOne(
      { _id: funding._id, status: "pending" },
      {
        $set: {
          status: "failed",
          gatewayMessage: "Payment validation failed.",
          updatedAt: new Date(),
        },
      },
    );
    return "failed";
  }

  const validatedTransactionId =
    typeof validation?.tran_id === "string" ? validation.tran_id : "";
  const validatedAmount = Number(validation?.amount);
  const expectedAmount = (funding.amountPoisha ?? 0) / 100;

  if (
    validatedTransactionId !== transactionId ||
    !Number.isFinite(validatedAmount) ||
    Math.abs(validatedAmount - expectedAmount) > 0.01
  ) {
    await collection().updateOne(
      { _id: funding._id, status: "pending" },
      {
        $set: {
          status: "failed",
          gatewayMessage: "Payment details did not match this contribution.",
          updatedAt: new Date(),
        },
      },
    );
    return "invalid";
  }

  const bankTransactionId =
    readOptionalString(validation?.bank_tran_id) ??
    readOptionalString(payload.bank_tran_id) ??
    "";

  await collection().updateOne(
    { _id: funding._id, status: { $ne: "paid" } },
    {
      $set: {
        status: "paid",
        paidAt: funding.paidAt ?? new Date(),
        updatedAt: new Date(),
        gatewayValidationId: validationId,
        gatewayBankTransactionId: bankTransactionId,
        gatewayValidationStatus: validationStatus,
      },
    },
  );

  return "paid";
}
