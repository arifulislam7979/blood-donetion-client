import { apiError, requireActiveApiUser } from "@/lib/server/api-auth";
import { getDonationRequestById } from "@/lib/server/donation-requests";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await params;
    const donationRequest = await getDonationRequestById(id);

    if (!donationRequest) {
      return apiError("Donation request not found.", 404);
    }

    return Response.json({ request: donationRequest });
  } catch {
    return apiError("We couldn't load this donation request right now.", 500);
  }
}
