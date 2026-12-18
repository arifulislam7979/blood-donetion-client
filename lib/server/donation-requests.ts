import { ObjectId, type Filter, type WithId } from "mongodb";
import {
  isBloodGroup,
  isDonationRequestStatus,
  type DonationRequest,
  type DonationRequestEditableFields,
  type DonationRequestStatus,
  type DonationRequestStatusFilter,
  type StaffStats,
} from "@/lib/donation-requests";
import { buildPaginationMeta, type PaginationMeta } from "@/lib/pagination";
import { getDb } from "./mongodb";

export const DONATION_REQUESTS_COLLECTION = "donationRequests";

type DonationRequestDocument = {
  _id: ObjectId;
  requesterId: string;
  requesterName?: string | null;
  requesterEmail?: string | null;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName?: string;
  fullAddress?: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  requestMessage?: string;
  status: string;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
};

function collection() {
  return getDb().collection<DonationRequestDocument>(
    DONATION_REQUESTS_COLLECTION,
  );
}

function toIsoString(value: Date | string | undefined): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return new Date(0).toISOString();
}

function toDateField(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return value.slice(0, 10);
  return "";
}

function toOptionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function mapDonationRequest(
  doc: WithId<DonationRequestDocument> | DonationRequestDocument,
): DonationRequest {
  return {
    id: String(doc._id),
    requesterName: toOptionalString(doc.requesterName),
    requesterEmail: toOptionalString(doc.requesterEmail),
    recipientName: String(doc.recipientName ?? ""),
    recipientDistrict: String(doc.recipientDistrict ?? ""),
    recipientUpazila: String(doc.recipientUpazila ?? ""),
    hospitalName: String(doc.hospitalName ?? ""),
    fullAddress: String(doc.fullAddress ?? ""),
    donationDate: toDateField(doc.donationDate),
    donationTime: String(doc.donationTime ?? ""),
    bloodGroup: isBloodGroup(doc.bloodGroup) ? doc.bloodGroup : "O+",
    requestMessage: String(doc.requestMessage ?? ""),
    status: isDonationRequestStatus(doc.status) ? doc.status : "pending",
    donorName: toOptionalString(doc.donorName),
    donorEmail: toOptionalString(doc.donorEmail),
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export async function getRecentRequestsForDonor(
  requesterId: string,
  limit = 3,
): Promise<DonationRequest[]> {
  const docs = await collection()
    .find({ requesterId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .toArray();

  return docs.map(mapDonationRequest);
}

export async function listDonationRequests(options: {
  requesterId?: string;
  status?: DonationRequestStatusFilter;
  page: number;
  pageSize: number;
}): Promise<{ requests: DonationRequest[]; pagination: PaginationMeta }> {
  const filter: Filter<DonationRequestDocument> = {};

  if (options.requesterId) {
    filter.requesterId = options.requesterId;
  }
  if (options.status && options.status !== "all") {
    filter.status = options.status;
  }

  const skip = (options.page - 1) * options.pageSize;
  const [total, docs] = await Promise.all([
    collection().countDocuments(filter),
    collection()
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(options.pageSize)
      .toArray(),
  ]);

  return {
    requests: docs.map(mapDonationRequest),
    pagination: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

export async function createDonationRequest(input: {
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  fields: DonationRequestEditableFields;
}): Promise<DonationRequest> {
  const now = new Date();
  const doc: DonationRequestDocument = {
    _id: new ObjectId(),
    requesterId: input.requesterId,
    requesterName: input.requesterName,
    requesterEmail: input.requesterEmail,
    ...input.fields,
    status: "pending",
    donorName: null,
    donorEmail: null,
    createdAt: now,
    updatedAt: now,
  };

  await collection().insertOne(doc);
  return mapDonationRequest(doc);
}

export async function getDonationRequestById(
  id: string,
): Promise<DonationRequest | null> {
  const objectId = toObjectId(id);
  if (!objectId) return null;

  const doc = await collection().findOne({ _id: objectId });
  return doc ? mapDonationRequest(doc) : null;
}

export async function getDonationRequestForOwner(
  id: string,
  requesterId: string,
): Promise<DonationRequest | null> {
  const objectId = toObjectId(id);
  if (!objectId) return null;

  const doc = await collection().findOne({
    _id: objectId,
    requesterId,
  });

  return doc ? mapDonationRequest(doc) : null;
}

export async function updateDonationRequestFields(
  id: string,
  fields: DonationRequestEditableFields,
  requesterId?: string,
): Promise<DonationRequest | null> {
  const objectId = toObjectId(id);
  if (!objectId) return null;

  const filter: Filter<DonationRequestDocument> = { _id: objectId };
  if (requesterId !== undefined) {
    filter.requesterId = requesterId;
  }

  const result = await collection().updateOne(filter, {
    $set: { ...fields, updatedAt: new Date() },
  });

  if (result.matchedCount === 0) return null;

  return requesterId !== undefined
    ? getDonationRequestForOwner(id, requesterId)
    : getDonationRequestById(id);
}

export type StatusUpdateResult =
  | { outcome: "updated"; request: DonationRequest }
  | { outcome: "not_found" }
  | { outcome: "invalid_state" };

export async function setDonationRequestStatus(
  id: string,
  nextStatus: DonationRequestStatus,
  options: {
    requesterId?: string;
    onlyFromStatus?: DonationRequestStatus;
  } = {},
): Promise<StatusUpdateResult> {
  const objectId = toObjectId(id);
  if (!objectId) return { outcome: "not_found" };

  const scopeFilter: Filter<DonationRequestDocument> = { _id: objectId };
  if (options.requesterId !== undefined) {
    scopeFilter.requesterId = options.requesterId;
  }

  const existing = await collection().findOne(scopeFilter);
  if (!existing) return { outcome: "not_found" };

  if (
    options.onlyFromStatus &&
    existing.status !== options.onlyFromStatus
  ) {
    return { outcome: "invalid_state" };
  }

  const updateFilter: Filter<DonationRequestDocument> = { ...scopeFilter };
  if (options.onlyFromStatus) {
    updateFilter.status = options.onlyFromStatus;
  }

  const result = await collection().updateOne(updateFilter, {
    $set: { status: nextStatus, updatedAt: new Date() },
  });

  if (result.matchedCount === 0) {
    const stillExists = await collection().findOne(scopeFilter, {
      projection: { _id: 1 },
    });
    return stillExists
      ? { outcome: "invalid_state" }
      : { outcome: "not_found" };
  }

  const updated = await getDonationRequestById(id);
  return updated
    ? { outcome: "updated", request: updated }
    : { outcome: "not_found" };
}

export async function deleteDonationRequest(
  id: string,
  requesterId?: string,
): Promise<boolean> {
  const objectId = toObjectId(id);
  if (!objectId) return false;

  const filter: Filter<DonationRequestDocument> = { _id: objectId };
  if (requesterId !== undefined) {
    filter.requesterId = requesterId;
  }

  const result = await collection().deleteOne(filter);
  return result.deletedCount > 0;
}

export async function getStaffStats(): Promise<StaffStats> {
  const db = getDb();

  const [totalDonors, totalRequests, fundingTotals] = await Promise.all([
    db.collection("user").countDocuments({ role: "donor" }),
    collection().countDocuments({}),
    db
      .collection("fundings")
      .aggregate<{ total: number }>([
        { $match: { status: "paid" } },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amountPoisha", 0] } },
          },
        },
      ])
      .toArray(),
  ]);

  const fundingValue = fundingTotals[0]?.total;
  const totalFundingPoisha =
    typeof fundingValue === "number" && Number.isFinite(fundingValue)
      ? Math.round(fundingValue)
      : 0;

  return {
    totalDonors,
    totalFundingPoisha,
    totalRequests,
  };
}
