import {
  isDonationRequestStatusFilter,
  parseDonationRequestFields,
  type DonationRequestListResponse,
} from "@/lib/donation-requests";
import { parsePaginationParams } from "@/lib/pagination";
import {
  apiError,
  requireActiveApiUser,
} from "@/lib/server/api-auth";
import {
  createDonationRequest,
  listDonationRequests,
} from "@/lib/server/donation-requests";

export async function GET(request: Request) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { searchParams } = new URL(request.url);

  const rawStatus = searchParams.get("status") ?? "all";
  const status = rawStatus === "" ? "all" : rawStatus;
  if (!isDonationRequestStatusFilter(status)) {
    return apiError("Invalid status filter.", 400);
  }

  const paginationResult = parsePaginationParams(searchParams);
  if (!paginationResult.ok) {
    return apiError(paginationResult.error, 400);
  }

  try {
    const data = await listDonationRequests({
      requesterId: user.role === "donor" ? user.id : undefined,
      status,
      page: paginationResult.page,
      pageSize: paginationResult.pageSize,
    });

    const body: DonationRequestListResponse = data;
    return Response.json(body);
  } catch {
    return apiError("We couldn't load donation requests right now.", 500);
  }
}

export async function POST(request: Request) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  if (user.role !== "donor") {
    return apiError("Only donors can create donation requests.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError("Invalid request body.", 400);
  }

  const parsed = parseDonationRequestFields(body as Record<string, unknown>);
  if (!parsed.ok) return apiError(parsed.error, 400);

  try {
    const request = await createDonationRequest({
      requesterId: user.id,
      requesterName: user.name,
      requesterEmail: user.email,
      fields: parsed.data,
    });

    return Response.json({ request }, { status: 201 });
  } catch {
    return apiError("We couldn't create your donation request.", 500);
  }
}
