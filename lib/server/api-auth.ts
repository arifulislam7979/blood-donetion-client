import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  normalizeDashboardUser,
  type DashboardUser,
} from "@/lib/dashboard-user";

type ApiAuthResult =
  | { ok: true; user: DashboardUser }
  | { ok: false; response: Response };

export function apiError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

/**
 * Resolve the signed-in Better Auth session for route handlers. Private API
 * routes only accept active accounts, and blocked accounts receive a distinct
 * response so the client can redirect to the blocked screen.
 */
export async function requireActiveApiUser(): Promise<ApiAuthResult> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const user = normalizeDashboardUser(session?.user);

    if (!session || !user) {
      return {
        ok: false,
        response: apiError("You need to sign in to continue.", 401),
      };
    }

    if (user.status === "blocked") {
      return {
        ok: false,
        response: apiError("This account has been blocked.", 403),
      };
    }

    return { ok: true, user };
  } catch {
    return {
      ok: false,
      response: apiError("We couldn't verify your session.", 500),
    };
  }
}
