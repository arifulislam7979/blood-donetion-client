import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { connectMongo } from "@/lib/server/mongodb";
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


export async function requireActiveApiUser(): Promise<ApiAuthResult> {
  try {
    await connectMongo();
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
