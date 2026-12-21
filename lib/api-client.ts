"use client";

import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

class ApiAuthError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiAuthError";
    this.status = status;
  }
}

type CachedToken = {
  token: string;
  /** User id from the JWT payload, used to avoid reusing a token after an account switch. */
  userId: string | null;
  /** Timestamp (ms) after which the token should be refreshed. */
  expiresAt: number;
};

type SessionState = {
  userId: string | null;
  isSettledSignedOut: boolean;
};

type SessionAtomLike = {
  get?: () => {
    data?: { user?: { id?: unknown } } | null;
    isPending?: unknown;
  } | undefined;
  subscribe?: (listener: () => void) => (() => void) | void;
};

type AuthClientInternals = {
  $fetch?: (
    path: string,
    options?: { method?: string; cache?: RequestCache }
  ) => Promise<{ data?: unknown; error?: unknown }>;
  $store?: {
    atoms?: {
      session?: SessionAtomLike;
    };
  };
};

const authClientInternals = authClient as unknown as AuthClientInternals;

const TOKEN_REFRESH_MARGIN_MS = 30_000;
const FALLBACK_TOKEN_TTL_MS = 60_000;

let cachedToken: CachedToken | null = null;
let pendingTokenRequest: Promise<string> | null = null;

function readSessionState(): SessionState {
  try {
    const state = authClientInternals.$store?.atoms?.session?.get?.();
    if (!state) return { userId: null, isSettledSignedOut: false };

    const userId = state.data?.user?.id;
    return {
      userId: typeof userId === "string" && userId.length > 0 ? userId : null,
      isSettledSignedOut: state.data == null && state.isPending === false,
    };
  } catch {
    return { userId: null, isSettledSignedOut: false };
  }
}

function readTokenPayload(token: string): {
  userId: string | null;
  expiresAt: number;
} {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return { userId: null, expiresAt: 0 };

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as {
      id?: unknown;
      sub?: unknown;
      exp?: unknown;
    };

    const userId =
      typeof payload.id === "string" && payload.id
        ? payload.id
        : typeof payload.sub === "string" && payload.sub
          ? payload.sub
          : null;
    const expiresAt =
      typeof payload.exp === "number" && Number.isFinite(payload.exp)
        ? payload.exp * 1000
        : 0;

    return { userId, expiresAt };
  } catch {
    return { userId: null, expiresAt: 0 };
  }
}

function normalizeTokenError(error: unknown): ApiAuthError {
  if (error instanceof ApiAuthError) return error;

  if (error && typeof error === "object") {
    const record = error as {
      status?: unknown;
      statusText?: unknown;
      message?: unknown;
    };
    const status =
      typeof record.status === "number" ? record.status : 401;
    if (status >= 500) {
      return new ApiAuthError(
        status,
        "Authentication service is temporarily unavailable. Please try again."
      );
    }
    const message =
      typeof record.message === "string" && record.message.trim()
        ? record.message
        : typeof record.statusText === "string" && record.statusText.trim()
          ? record.statusText
          : "You need to sign in to continue.";
    return new ApiAuthError(status, message);
  }

  return new ApiAuthError(401, "You need to sign in to continue.");
}

async function requestFreshToken(): Promise<string> {
  const fetcher = authClientInternals.$fetch;
  if (!fetcher) {
    throw new ApiAuthError(401, "You need to sign in to continue.");
  }

  let result: { data?: unknown; error?: unknown };
  try {
    result = await fetcher("/token", { method: "GET", cache: "no-store" });
  } catch (error) {
    throw normalizeTokenError(error);
  }

  if (result?.error) {
    throw normalizeTokenError(result.error);
  }

  const data = result?.data as { token?: unknown } | null | undefined;
  const token = data?.token;
  if (typeof token !== "string" || token.length === 0) {
    throw new ApiAuthError(401, "You need to sign in to continue.");
  }

  return token;
}

function isCachedTokenFresh(
  entry: CachedToken,
  session: SessionState
): boolean {
  if (Date.now() >= entry.expiresAt - TOKEN_REFRESH_MARGIN_MS) return false;
  if (session.isSettledSignedOut) return false;
  if (session.userId && entry.userId && session.userId !== entry.userId) {
    return false;
  }
  return true;
}

/**
 * Returns a Better Auth-issued JWT from the session-authenticated
 * `/api/auth/token` endpoint. Tokens are cached in memory until shortly before
 * their `exp` claim so bursts of private API calls share a single token.
 */
async function getAuthToken(forceRefresh = false): Promise<string> {
  const session = readSessionState();

  if (!forceRefresh && cachedToken && isCachedTokenFresh(cachedToken, session)) {
    return cachedToken.token;
  }

  if (!forceRefresh && pendingTokenRequest) {
    return pendingTokenRequest;
  }

  const request = requestFreshToken().then((token) => {
    const payload = readTokenPayload(token);
    const expiresAt =
      payload.expiresAt > Date.now()
        ? payload.expiresAt
        : Date.now() + FALLBACK_TOKEN_TTL_MS;

    cachedToken = {
      token,
      userId: payload.userId ?? session.userId,
      expiresAt,
    };
    return token;
  });

  if (!forceRefresh) {
    pendingTokenRequest = request;
  }

  try {
    return await request;
  } finally {
    if (pendingTokenRequest === request) {
      pendingTokenRequest = null;
    }
  }
}

/**
 * Clears the in-memory JWT cache (useful after signing out or switching users).
 */
export function clearApiTokenCache(): void {
  cachedToken = null;
  pendingTokenRequest = null;
}

const sessionAtom = authClientInternals.$store?.atoms?.session;
if (sessionAtom?.subscribe) {
  sessionAtom.subscribe(() => {
    if (!cachedToken) return;
    const session = readSessionState();
    if (
      session.isSettledSignedOut ||
      (session.userId &&
        cachedToken.userId &&
        session.userId !== cachedToken.userId)
    ) {
      cachedToken = null;
    }
  });
}

function authErrorResponse(error: unknown): Response {
  const normalized = normalizeTokenError(error);
  const status = normalized.status >= 500 ? 503 : 401;
  const message =
    status === 503
      ? "Authentication service is temporarily unavailable. Please try again."
      : normalized.message || "You need to sign in to continue.";

  return Response.json(
    { success: false, message, error: message },
    { status }
  );
}

/**
 * Private API requests to the Express backend must carry a Better Auth JWT in
 * `Authorization: Bearer <token>`. Public endpoints continue to use plain
 * `fetch(apiUrl(...))` without a token.
 *
 * On a `401` response the token is refreshed once and the request is retried.
 */
export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  let token: string;
  try {
    token = await getAuthToken();
  } catch (error) {
    return authErrorResponse(error);
  }

  const send = (authToken: string): Promise<Response> => {
    const headers = new Headers(init.headers);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    headers.set("Authorization", `Bearer ${authToken}`);

    return fetch(apiUrl(path), {
      ...init,
      headers,
      credentials: "include",
    });
  };

  let response = await send(token);

  if (response.status === 401) {
    try {
      const refreshedToken = await getAuthToken(true);
      if (refreshedToken) {
        response = await send(refreshedToken);
      }
    } catch {
      // Keep the original 401 response so callers can show their sign-in state.
    }
  }

  return response;
}
