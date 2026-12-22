import type { PaginationMeta } from "./pagination";

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const DONATION_REQUEST_STATUSES = [
  "pending",
  "inprogress",
  "done",
  "canceled",
] as const;

export type DonationRequestStatus = (typeof DONATION_REQUEST_STATUSES)[number];

export const DONATION_REQUEST_STATUS_FILTERS = [
  "all",
  ...DONATION_REQUEST_STATUSES,
] as const;

export type DonationRequestStatusFilter =
  (typeof DONATION_REQUEST_STATUS_FILTERS)[number];

export const DONATION_REQUEST_STATUS_LABELS: Record<
  DonationRequestStatus,
  string
> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export const DONATION_REQUEST_STATUS_FILTER_OPTIONS: readonly {
  value: DonationRequestStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: DONATION_REQUEST_STATUS_LABELS.pending },
  { value: "inprogress", label: DONATION_REQUEST_STATUS_LABELS.inprogress },
  { value: "done", label: DONATION_REQUEST_STATUS_LABELS.done },
  { value: "canceled", label: DONATION_REQUEST_STATUS_LABELS.canceled },
];

export type DonationRequest = {
  id: string;
  requesterId: string;
  requesterName: string | null;
  requesterEmail: string | null;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  /** ISO calendar date: YYYY-MM-DD */
  donationDate: string;
  /** 24-hour clock time: HH:mm */
  donationTime: string;
  bloodGroup: BloodGroup;
  requestMessage: string;
  status: DonationRequestStatus;
  donorName: string | null;
  donorEmail: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DonationRequestEditableFields = Pick<
  DonationRequest,
  | "recipientName"
  | "recipientDistrict"
  | "recipientUpazila"
  | "hospitalName"
  | "fullAddress"
  | "donationDate"
  | "donationTime"
  | "bloodGroup"
  | "requestMessage"
>;

export type DonationRequestListResponse = {
  requests: DonationRequest[];
  pagination: PaginationMeta;
};

/**
 * Safer projection exposed by the public pending-requests list. Contact,
 * address and message details stay behind the authenticated details page.
 */
export type PublicDonationRequest = Pick<
  DonationRequest,
  | "id"
  | "requesterId"
  | "recipientName"
  | "recipientDistrict"
  | "recipientUpazila"
  | "bloodGroup"
  | "donationDate"
  | "donationTime"
  | "status"
>;

export type PublicDonationRequestListResponse = {
  requests: PublicDonationRequest[];
  pagination: PaginationMeta;
};

export type DonorOverviewData = {
  role: "donor";
  recentRequests: DonationRequest[];
};

export type StaffStats = {
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
};

export type DonationRequestTrendPeriod = "daily" | "weekly" | "monthly";

export type DonationRequestTrendPoint = {
  key: string;
  label: string;
  fullLabel: string;
  count: number;
};

export type DonationRequestTrendSeries = Record<
  DonationRequestTrendPeriod,
  DonationRequestTrendPoint[]
>;

export type DonationRequestStatusCounts = Record<
  DonationRequestStatus,
  number
>;

export type StaffAnalytics = {
  statusCounts: DonationRequestStatusCounts;
  trends: DonationRequestTrendSeries;
};

export type StaffOverviewData = {
  role: "volunteer" | "admin";
  stats: StaffStats;
  analytics: StaffAnalytics;
};

export type DashboardOverviewData = DonorOverviewData | StaffOverviewData;

export function isBloodGroup(value: unknown): value is BloodGroup {
  return (
    typeof value === "string" &&
    (BLOOD_GROUPS as readonly string[]).includes(value)
  );
}

export function isDonationRequestStatus(
  value: unknown,
): value is DonationRequestStatus {
  return (
    typeof value === "string" &&
    (DONATION_REQUEST_STATUSES as readonly string[]).includes(value)
  );
}

export function isDonationRequestStatusFilter(
  value: unknown,
): value is DonationRequestStatusFilter {
  return (
    typeof value === "string" &&
    (DONATION_REQUEST_STATUS_FILTERS as readonly string[]).includes(value)
  );
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function isValidTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

type ParseResult =
  | { ok: true; data: DonationRequestEditableFields }
  | { ok: false; error: string };

export function parseDonationRequestFields(
  payload: Record<string, unknown>,
): ParseResult {
  const recipientName = readText(payload.recipientName);
  const recipientDistrict = readText(payload.recipientDistrict);
  const recipientUpazila = readText(payload.recipientUpazila);
  const hospitalName = readText(payload.hospitalName);
  const fullAddress = readText(payload.fullAddress);
  const donationDate = readText(payload.donationDate);
  const donationTime = readText(payload.donationTime);
  const requestMessage = readText(payload.requestMessage);
  const bloodGroup = payload.bloodGroup;

  if (recipientName.length < 2) {
    return { ok: false, error: "Recipient name must be at least 2 characters." };
  }
  if (recipientName.length > 100) {
    return {
      ok: false,
      error: "Recipient name must be 100 characters or fewer.",
    };
  }
  if (!recipientDistrict) {
    return { ok: false, error: "Recipient district is required." };
  }
  if (recipientDistrict.length > 100) {
    return {
      ok: false,
      error: "Recipient district must be 100 characters or fewer.",
    };
  }
  if (!recipientUpazila) {
    return { ok: false, error: "Recipient upazila is required." };
  }
  if (recipientUpazila.length > 100) {
    return {
      ok: false,
      error: "Recipient upazila must be 100 characters or fewer.",
    };
  }
  if (hospitalName.length < 2) {
    return { ok: false, error: "Hospital name must be at least 2 characters." };
  }
  if (hospitalName.length > 150) {
    return {
      ok: false,
      error: "Hospital name must be 150 characters or fewer.",
    };
  }
  if (fullAddress.length < 5) {
    return {
      ok: false,
      error: "Please enter the full address (at least 5 characters).",
    };
  }
  if (fullAddress.length > 300) {
    return {
      ok: false,
      error: "Full address must be 300 characters or fewer.",
    };
  }
  if (!isValidDateString(donationDate)) {
    return { ok: false, error: "Please choose a valid donation date." };
  }
  if (!isValidTimeString(donationTime)) {
    return { ok: false, error: "Please choose a valid donation time." };
  }
  if (!isBloodGroup(bloodGroup)) {
    return { ok: false, error: "Please choose a valid blood group." };
  }
  if (requestMessage.length < 5) {
    return {
      ok: false,
      error: "Please add a short request message (at least 5 characters).",
    };
  }
  if (requestMessage.length > 500) {
    return {
      ok: false,
      error: "Request message must be 500 characters or fewer.",
    };
  }

  return {
    ok: true,
    data: {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      donationDate,
      donationTime,
      bloodGroup,
      requestMessage,
    },
  };
}

export function formatDonationDate(value: string): string {
  if (!isValidDateString(value)) return value || "—";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDonationTime(value: string): string {
  if (!isValidTimeString(value)) return value || "—";
  const [hoursPart, minutesPart] = value.split(":");
  const hours = Number(hoursPart);
  const minutes = Number(minutesPart);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}
