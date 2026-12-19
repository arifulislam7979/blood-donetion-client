import {
  type PublicDonationRequest,
  type PublicDonationRequestListResponse,
} from "@/lib/donation-requests";
import { parsePaginationParams } from "@/lib/pagination";
import { apiError } from "@/lib/server/api-auth";
import { listDonationRequests } from "@/lib/server/donation-requests";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams, 10);

  if (!pagination.ok) {
    return apiError(pagination.error, 400);
  }

  try {
    const data = await listDonationRequests({
      status: "pending",
      page: pagination.page,
      pageSize: pagination.pageSize,
    });

    const requests: PublicDonationRequest[] = data.requests.map((request) => ({
      id: request.id,
      recipientName: request.recipientName,
      recipientDistrict: request.recipientDistrict,
      recipientUpazila: request.recipientUpazila,
      bloodGroup: request.bloodGroup,
      donationDate: request.donationDate,
      donationTime: request.donationTime,
      status: request.status,
    }));

    const response: PublicDonationRequestListResponse = {
      requests,
      pagination: data.pagination,
    };

    return Response.json(response);
  } catch {
    return apiError("We couldn't load donation requests right now.", 500);
  }
}
