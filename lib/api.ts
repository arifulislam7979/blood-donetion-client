const configuredApiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const trimmedApiUrl = configuredApiUrl.replace(/\/+$/, "");

export const API_BASE_URL = trimmedApiUrl.endsWith("/api/v1")
  ? trimmedApiUrl
  : `${trimmedApiUrl}/api/v1`;

/**
 * Browser requests go through the same-origin rewrite in `next.config.ts`
 * (`/api/v1/*` -> `${API_BASE_URL}/*`).
 *
 * Public endpoints can keep using plain `fetch(apiUrl(path))`. Private
 * endpoints must use `apiFetch` from `@/lib/api-client`, which attaches the
 * signed-in user's Better Auth JWT as `Authorization: Bearer <token>` (the
 * Express API verifies it against `/api/auth/jwks`).
 */
const BROWSER_API_PROXY_BASE = "/api/v1";

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (typeof window !== "undefined") {
    return `${BROWSER_API_PROXY_BASE}${normalizedPath}`;
  }

  return `${API_BASE_URL}${normalizedPath}`;
}
