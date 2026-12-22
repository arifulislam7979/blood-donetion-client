import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  apiError,
  requireActiveApiUser,
} from "@/lib/server/api-auth";
import {
  getRecentRequestsForDonor,
  getStaffAnalytics,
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

    const { token } = await auth.api.getToken({
      headers: await headers(),
    });
    if (typeof token !== "string" || token.length === 0) {
      return apiError("We couldn't load your dashboard right now.", 401);
    }

    const [totalFunding, staffCounts, analytics] = await Promise.all([
      fetchFundingTotalFromApi(token),
      getStaffStats(),
      getStaffAnalytics(),
    ]);
    const data: StaffOverviewData = {
      role: user.role,
      stats: {
        ...staffCounts,
        totalFunding,
      },
      analytics,
    };
    return Response.json(data);
  } catch {
    return apiError("We couldn't load your dashboard right now.", 500);
  }
}
