export const DASHBOARD_ROLES = ["donor", "volunteer", "admin"] as const;
export type DashboardRole = (typeof DASHBOARD_ROLES)[number];

export const ACCOUNT_STATUSES = ["active", "blocked"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  avatar: string | null;
  role: DashboardRole;
  status: AccountStatus;
  bloodGroup: string | null;
  district: string | null;
  upazila: string | null;
};

export const ROLE_LABELS: Record<DashboardRole, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

export const ROLE_WORKSPACE_LABELS: Record<DashboardRole, string> = {
  donor: "Donor workspace",
  volunteer: "Volunteer desk",
  admin: "Admin console",
};

export function normalizeDashboardRole(value: unknown): DashboardRole {
  return value === "admin" || value === "volunteer" || value === "donor"
    ? value
    : "donor";
}

export function normalizeAccountStatus(value: unknown): AccountStatus {
  return value === "blocked" ? "blocked" : "active";
}

function readNonEmptyString(
  record: Record<string, unknown>,
  key: string,
): string | null {
  const value = record[key];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Resolve a user's profile picture from Better Auth's built-in `image` field
 * with a fallback to the custom `avatar` field (or vice versa).
 */
export function resolveUserImage(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return null;

  const record = raw as Record<string, unknown>;
  return (
    readNonEmptyString(record, "image") ??
    readNonEmptyString(record, "avatar")
  );
}

/**
 * Better Auth returns additional user fields (role, status, profile fields) on
 * the session user. Normalising once keeps every dashboard component working
 * with a small, predictable shape instead of loose session data.
 */
export function normalizeDashboardUser(raw: unknown): DashboardUser | null {
  if (!raw || typeof raw !== "object") return null;

  const record = raw as Record<string, unknown>;
  const id = readNonEmptyString(record, "id");
  if (!id) return null;

  const image = resolveUserImage(record);
  const avatar = readNonEmptyString(record, "avatar") ?? image;

  return {
    id,
    name: readNonEmptyString(record, "name") ?? "BloodBridge member",
    email: readNonEmptyString(record, "email") ?? "",
    emailVerified: record.emailVerified === true,
    image,
    avatar,
    role: normalizeDashboardRole(record.role),
    status: normalizeAccountStatus(record.status),
    bloodGroup: readNonEmptyString(record, "bloodGroup"),
    district: readNonEmptyString(record, "district"),
    upazila: readNonEmptyString(record, "upazila"),
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "BB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getFirstName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "there";
  return trimmed.split(/\s+/)[0];
}

export function getUserLocation(user: DashboardUser): string | null {
  const parts = [user.upazila, user.district].filter(
    (part): part is string => Boolean(part),
  );

  return parts.length > 0 ? parts.join(", ") : null;
}
