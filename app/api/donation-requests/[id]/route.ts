import {
  isDonationRequestStatus,
  parseDonationRequestFields,
} from "@/lib/donation-requests";
import {
  apiError,
  requireActiveApiUser,
} from "@/lib/server/api-auth";
import {
  deleteDonationRequest,
  getDonationRequestById,
  getDonationRequestForOwner,
  setDonationRequestStatus,
  updateDonationRequestFields,
} from "@/lib/server/donation-requests";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { id } = await params;

  try {
    const request =
      user.role === "donor"
        ? await getDonationRequestForOwner(id, user.id)
        : await getDonationRequestById(id);

    if (!request) return apiError("Donation request not found.", 404);
    return Response.json({ request });
  } catch {
    return apiError("We couldn't load this donation request.", 500);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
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

  const payload = body as Record<string, unknown>;

  try {
    if ("status" in payload) {
      const nextStatus = payload.status;

      if (user.role === "donor") {
        if (nextStatus !== "done" && nextStatus !== "canceled") {
          return apiError(
            "A request can only be marked done or canceled.",
            400,
          );
        }

        const result = await setDonationRequestStatus(id, nextStatus, {
          requesterId: user.id,
          onlyFromStatus: "inprogress",
        });

        if (result.outcome === "not_found") {
          return apiError("Donation request not found.", 404);
        }
        if (result.outcome === "invalid_state") {
          return apiError(
            "Only in-progress requests can be marked done or canceled.",
            409,
          );
        }

        return Response.json({ request: result.request });
      }

      if (!isDonationRequestStatus(nextStatus)) {
        return apiError("Please choose a valid donation status.", 400);
      }

      const result = await setDonationRequestStatus(id, nextStatus);

      if (result.outcome === "not_found") {
        return apiError("Donation request not found.", 404);
      }
      if (result.outcome === "invalid_state") {
        return apiError("This donation request couldn't be updated.", 409);
      }

      return Response.json({ request: result.request });
    }

    if (user.role === "volunteer") {
      return apiError("Volunteers can only update donation status.", 403);
    }

    const parsed = parseDonationRequestFields(payload);
    if (!parsed.ok) return apiError(parsed.error, 400);

    const updated =
      user.role === "donor"
        ? await updateDonationRequestFields(id, parsed.data, user.id)
        : await updateDonationRequestFields(id, parsed.data);

    if (!updated) return apiError("Donation request not found.", 404);

    return Response.json({ request: updated });
  } catch {
    return apiError("We couldn't update this donation request.", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const authResult = await requireActiveApiUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { id } = await params;

  if (user.role === "volunteer") {
    return apiError("Volunteers cannot delete donation requests.", 403);
  }

  try {
    const deleted =
      user.role === "admin"
        ? await deleteDonationRequest(id)
        : await deleteDonationRequest(id, user.id);

    if (!deleted) return apiError("Donation request not found.", 404);
    return Response.json({ success: true });
  } catch {
    return apiError("We couldn't delete this donation request.", 500);
  }
}
