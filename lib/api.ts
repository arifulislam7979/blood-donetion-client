const configuredApiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const trimmedApiUrl = configuredApiUrl.replace(/\/+$/, "");

export const API_BASE_URL = trimmedApiUrl.endsWith("/api/v1")
  ? trimmedApiUrl
  : `${trimmedApiUrl}/api/v1`;

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
