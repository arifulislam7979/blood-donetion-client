import {
  type PublicDonationRequest,
  type PublicDonationRequestListResponse,
} from "@/lib/donation-requests";
import { parsePaginationParams } from "@/lib/pagination";
import { apiError } from "@/lib/server/api-auth";
import { listDonationRequests } from "@/lib/server/donation-requests";

const PUBLIC_DONATION_REQUESTS_PAGE_SIZE = 12;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pagination = parsePaginationParams(
    url.searchParams,
    PUBLIC_DONATION_REQUESTS_PAGE_SIZE,
  );

  if (!pagination.ok) {
    return apiError(pagination.error, 400);
  }

  try {
    const data = await listDonationRequests({
      status: "pending",
      page: pagination.page,
      pageSize: PUBLIC_DONATION_REQUESTS_PAGE_SIZE,
    });

    const requests: PublicDonationRequest[] = data.requests.map((request) => ({
      id: request.id,
      requesterId: request.requesterId,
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
