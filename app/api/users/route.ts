import { parsePaginationParams } from "@/lib/pagination";
import {
  apiError,
  requireActiveApiUser,
} from "@/lib/server/api-auth";
import { listUsers } from "@/lib/server/users";
import {
  isAccountStatusFilter,
  type AdminUserListResponse,
} from "@/lib/users";

export async function GET(request: Request) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  if (authResult.user.role !== "admin") {
    return apiError("Only admins can manage users.", 403);
  }

  const { searchParams } = new URL(request.url);

  const rawStatus = searchParams.get("status") ?? "all";
  const status = rawStatus === "" ? "all" : rawStatus;
  if (!isAccountStatusFilter(status)) {
    return apiError("Invalid status filter.", 400);
  }

  const paginationResult = parsePaginationParams(searchParams);
  if (!paginationResult.ok) {
    return apiError(paginationResult.error, 400);
  }

  try {
    const data = await listUsers({
      status,
      page: paginationResult.page,
      pageSize: paginationResult.pageSize,
    });

    const body: AdminUserListResponse = data;
    return Response.json(body);
  } catch {
    return apiError("We couldn't load users right now.", 500);
  }
}
