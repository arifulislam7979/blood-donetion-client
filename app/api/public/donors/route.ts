import { isBloodGroup } from "@/lib/donation-requests";
import type { PublicDonor } from "@/lib/donors";
import {
  buildPaginationMeta,
  parsePaginationParams,
} from "@/lib/pagination";
import { apiError } from "@/lib/server/api-auth";
import { getDb } from "@/lib/server/mongodb";

const PAGE_SIZE = 10;

type DonorDocument = {
  _id: { toString(): string };
  name?: string;
  email?: string;
  image?: string | null;
  avatar?: string | null;
  bloodGroup?: string;
  district?: string | null;
  upazila?: string | null;
};

function readOptionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const bloodGroup = readOptionalString(url.searchParams.get("bloodGroup"));
  const district = readOptionalString(url.searchParams.get("district"));
  const upazila = readOptionalString(url.searchParams.get("upazila"));

  if (!isBloodGroup(bloodGroup)) {
    return apiError("Please choose a valid blood group.", 400);
  }
  if (district && district.length > 100) {
    return apiError("District must be 100 characters or fewer.", 400);
  }
  if (upazila && upazila.length > 100) {
    return apiError("Upazila must be 100 characters or fewer.", 400);
  }

  const pagination = parsePaginationParams(url.searchParams, PAGE_SIZE);
  if (!pagination.ok) {
    return apiError(pagination.error, 400);
  }
  const { page } = pagination;

  const filter: Record<string, unknown> = {
    bloodGroup,
    role: { $nin: ["admin", "volunteer"] },
    status: { $ne: "blocked" },
  };
  if (district) filter.district = district;
  if (upazila) filter.upazila = upazila;

  try {
    const collection = (await getDb()).collection<DonorDocument>("user");
    const [total, docs] = await Promise.all([
      collection.countDocuments(filter),
      collection
        .find(filter, {
          projection: {
            name: 1,
            email: 1,
            image: 1,
            avatar: 1,
            bloodGroup: 1,
            district: 1,
            upazila: 1,
          },
        })
        .sort({ createdAt: -1, _id: 1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .toArray(),
    ]);

    const donors: PublicDonor[] = docs.map((doc) => {
      const image =
        readOptionalString(doc.image) ?? readOptionalString(doc.avatar);
      return {
        id: String(doc._id),
        name: readOptionalString(doc.name) ?? "BloodBridge donor",
        email: readOptionalString(doc.email) ?? "",
        image,
        avatar: readOptionalString(doc.avatar) ?? image,
        bloodGroup: readOptionalString(doc.bloodGroup) ?? bloodGroup,
        district: readOptionalString(doc.district),
        upazila: readOptionalString(doc.upazila),
      };
    });

    return Response.json({
      donors,
      total,
      limited: total > page * PAGE_SIZE,
      pagination: buildPaginationMeta(page, PAGE_SIZE, total),
    });
  } catch {
    return apiError("We couldn't search donors right now.", 500);
  }
}
