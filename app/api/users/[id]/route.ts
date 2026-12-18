import {
  apiError,
  requireActiveApiUser,
} from "@/lib/server/api-auth";
import { applyAdminUserAction } from "@/lib/server/users";
import { isAdminUserAction } from "@/lib/users";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteParams) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  if (authResult.user.role !== "admin") {
    return apiError("Only admins can manage users.", 403);
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError("Invalid request body.", 400);
  }

  const action = (body as Record<string, unknown>).action;
  if (!isAdminUserAction(action)) {
    return apiError("Please choose a valid user action.", 400);
  }

  try {
    const result = await applyAdminUserAction(
      authResult.user.id,
      id,
      action,
    );

    if (result.outcome === "not_found") {
      return apiError("User not found.", 404);
    }
    if (result.outcome === "forbidden") {
      return apiError(result.message, 403);
    }
    if (result.outcome === "conflict") {
      return apiError(result.message, 409);
    }

    return Response.json({ user: result.user });
  } catch {
    return apiError("We couldn't update this user right now.", 500);
  }
}
