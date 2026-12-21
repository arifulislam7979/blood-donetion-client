import { ObjectId, type Filter, type WithId } from "mongodb";
import {
  normalizeAccountStatus,
  normalizeDashboardRole,
} from "@/lib/dashboard-user";
import { buildPaginationMeta, type PaginationMeta } from "@/lib/pagination";
import {
  isAdminUserAction,
  type AccountStatusFilter,
  type AdminUser,
  type AdminUserAction,
} from "@/lib/users";
import { getDb } from "./mongodb";

export const USERS_COLLECTION = "user";

type UserDocument = {
  /** Better Auth stores ObjectIds; seeded or imported accounts may use string ids. */
  _id: ObjectId | string;
  name?: string;
  email?: string;
  emailVerified?: boolean;
  image?: string | null;
  avatar?: string | null;
  bloodGroup?: string | null;
  district?: string | null;
  upazila?: string | null;
  role?: string;
  status?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

async function collection() {
  const db = await getDb();
  return db.collection<UserDocument>(USERS_COLLECTION);
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(value: unknown): string | null {
  const text = readString(value);
  return text.length > 0 ? text : null;
}

function mapUser(doc: WithId<UserDocument> | UserDocument): AdminUser {
  const image =
    readOptionalString(doc.image) ?? readOptionalString(doc.avatar);
  const avatar = readOptionalString(doc.avatar) ?? image;

  return {
    id: String(doc._id),
    name: readString(doc.name) || "BloodBridge member",
    email: readString(doc.email),
    emailVerified: doc.emailVerified === true,
    image,
    avatar,
    bloodGroup: readOptionalString(doc.bloodGroup),
    district: readOptionalString(doc.district),
    upazila: readOptionalString(doc.upazila),
    role: normalizeDashboardRole(doc.role),
    status: normalizeAccountStatus(doc.status),
  };
}

export async function listUsers(options: {
  status?: AccountStatusFilter;
  page: number;
  pageSize: number;
}): Promise<{ users: AdminUser[]; pagination: PaginationMeta }> {
  const filter: Filter<UserDocument> = {};

  if (options.status === "blocked") {
    filter.status = "blocked";
  } else if (options.status === "active") {
    filter.status = { $ne: "blocked" };
  }

  const skip = (options.page - 1) * options.pageSize;
  const users = await collection();
  const [total, docs] = await Promise.all([
    users.countDocuments(filter),
    users
      .find(filter, {
        projection: {
          name: 1,
          email: 1,
          emailVerified: 1,
          image: 1,
          avatar: 1,
          bloodGroup: 1,
          district: 1,
          upazila: 1,
          role: 1,
          status: 1,
          createdAt: 1,
        },
      })
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(options.pageSize)
      .toArray(),
  ]);

  return {
    users: docs.map(mapUser),
    pagination: buildPaginationMeta(options.page, options.pageSize, total),
  };
}

function buildUserIdFilter(id: string): Filter<UserDocument> | null {
  const trimmedId = id.trim();
  if (!trimmedId) return null;

  const candidates: (ObjectId | string)[] = [];
  if (/^[a-f\d]{24}$/i.test(trimmedId)) {
    candidates.push(new ObjectId(trimmedId));
  }
  candidates.push(trimmedId);

  return { _id: { $in: candidates } };
}

export async function getUserById(id: string): Promise<AdminUser | null> {
  const filter = buildUserIdFilter(id);
  if (!filter) return null;

  const doc = await (await collection()).findOne(filter);
  return doc ? mapUser(doc) : null;
}

export type AdminUserActionOutcome =
  | { outcome: "updated"; user: AdminUser }
  | { outcome: "not_found" }
  | { outcome: "forbidden"; message: string }
  | { outcome: "conflict"; message: string };

export async function applyAdminUserAction(
  actorId: string,
  targetId: string,
  action: AdminUserAction,
): Promise<AdminUserActionOutcome> {
  if (!isAdminUserAction(action)) {
    return { outcome: "conflict", message: "Unsupported user action." };
  }

  const targetFilter = buildUserIdFilter(targetId);
  if (!targetFilter) return { outcome: "not_found" };

  const users = await collection();
  const existing = await users.findOne(targetFilter);
  if (!existing) return { outcome: "not_found" };

  const target = mapUser(existing);

  // No admin may change their own role or account status.
  if (actorId === target.id) {
    return {
      outcome: "forbidden",
      message: "You cannot change your own role or account status.",
    };
  }

  const removesActiveAdmin =
    target.role === "admin" &&
    target.status === "active" &&
    (action === "block" || action === "make-volunteer");

  if (removesActiveAdmin) {
    const activeAdmins = await users.countDocuments({
      role: "admin",
      status: { $ne: "blocked" },
    });

    if (activeAdmins <= 1) {
      return {
        outcome: "conflict",
        message: "At least one active admin must remain.",
      };
    }
  }

  let update: { role?: string; status?: string } | null = null;

  switch (action) {
    case "block":
      if (target.status === "blocked") {
        return { outcome: "conflict", message: "This user is already blocked." };
      }
      update = { status: "blocked" };
      break;
    case "unblock":
      if (target.status === "active") {
        return { outcome: "conflict", message: "This user is already active." };
      }
      update = { status: "active" };
      break;
    case "make-volunteer":
      if (target.role === "volunteer") {
        return {
          outcome: "conflict",
          message: "This user is already a volunteer.",
        };
      }
      update = { role: "volunteer" };
      break;
    case "make-admin":
      if (target.role === "admin") {
        return { outcome: "conflict", message: "This user is already an admin." };
      }
      update = { role: "admin" };
      break;
  }

  if (!update) {
    return { outcome: "conflict", message: "Unsupported user action." };
  }

  const result = await users.updateOne(
    { _id: existing._id },
    { $set: { ...update, updatedAt: new Date() } },
  );

  if (result.matchedCount === 0) return { outcome: "not_found" };

  const updated = await getUserById(target.id);
  return updated
    ? { outcome: "updated", user: updated }
    : { outcome: "not_found" };
}
