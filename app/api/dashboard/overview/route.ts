import {
  apiError,
  requireActiveApiUser,
} from "@/lib/server/api-auth";
import {
  getRecentRequestsForDonor,
  getStaffStats,
} from "@/lib/server/donation-requests";
import { fetchFundingTotalFromApi } from "@/lib/server/fundings";
import type {
  DonorOverviewData,
  StaffOverviewData,
} from "@/lib/donation-requests";

export async function GET(request: Request) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;

  try {
    if (user.role === "donor") {
      const recentRequests = await getRecentRequestsForDonor(user.id, 3);
      const data: DonorOverviewData = { role: "donor", recentRequests };
      return Response.json(data);
    }

    const [totalFunding, staffCounts] = await Promise.all([
      fetchFundingTotalFromApi(request.headers.get("cookie")),
      getStaffStats(),
    ]);
    const data: StaffOverviewData = {
      role: user.role,
      stats: {
        ...staffCounts,
        totalFunding,
      },
    };
    return Response.json(data);
  } catch {
    return apiError("We couldn't load your dashboard right now.", 500);
  }
}
