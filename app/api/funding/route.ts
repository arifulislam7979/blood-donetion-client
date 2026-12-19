import { parsePaginationParams } from "@/lib/pagination";
import { apiError, requireActiveApiUser } from "@/lib/server/api-auth";
import { listPaidFundings } from "@/lib/server/fundings";

export async function GET(request: Request) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const url = new URL(request.url);
  const pagination = parsePaginationParams(url.searchParams, 10);
  if (!pagination.ok) {
    return apiError(pagination.error, 400);
  }

  try {
    const data = await listPaidFundings({
      page: pagination.page,
      pageSize: pagination.pageSize,
    });
    return Response.json(data);
  } catch {
    return apiError("We couldn't load the funding history right now.", 500);
  }
}
