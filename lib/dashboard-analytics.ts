import {
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import {
  DONATION_REQUEST_STATUSES,
  isDonationRequestStatus,
  type DonationRequestStatusCounts,
  type DonationRequestTrendPoint,
  type DonationRequestTrendSeries,
} from "./donation-requests";

const DAILY_BUCKETS = 14;
const WEEKLY_BUCKETS = 8;
const MONTHLY_BUCKETS = 6;

type TrendActivityRecord = {
  createdAt: string | Date;
};

function isValidDate(value: Date): boolean {
  return !Number.isNaN(value.getTime());
}

function toValidDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return isValidDate(date) ? date : null;
}

/**
 * Earliest timestamp needed to build all three trend series. The server uses
 * this so it only reads the recent activity that can appear on the charts.
 */
export function getAnalyticsWindowStart(now: Date = new Date()): Date {
  const today = startOfDay(now);
  const monthStart = startOfMonth(subMonths(today, MONTHLY_BUCKETS - 1));
  const weekStart = subWeeks(
    startOfWeek(today, { weekStartsOn: 0 }),
    WEEKLY_BUCKETS - 1,
  );
  const dayStart = subDays(today, DAILY_BUCKETS - 1);

  return new Date(
    Math.min(monthStart.getTime(), weekStart.getTime(), dayStart.getTime()),
  );
}

export function createEmptyStatusCounts(): DonationRequestStatusCounts {
  return {
    pending: 0,
    inprogress: 0,
    done: 0,
    canceled: 0,
  };
}

export function countRequestsByStatus(
  records: readonly { status: string }[],
): DonationRequestStatusCounts {
  const counts = createEmptyStatusCounts();

  for (const record of records) {
    if (isDonationRequestStatus(record.status)) {
      counts[record.status] += 1;
    }
  }

  return counts;
}

export function buildDonationRequestTrendSeries(
  activity: readonly TrendActivityRecord[],
  now: Date = new Date(),
): DonationRequestTrendSeries {
  const today = startOfDay(now);
  const validDates = activity
    .map((record) => toValidDate(record.createdAt))
    .filter((date): date is Date => date !== null);

  const daily: DonationRequestTrendPoint[] = Array.from(
    { length: DAILY_BUCKETS },
    (_, index) => {
      const date = subDays(today, DAILY_BUCKETS - 1 - index);
      return {
        key: format(date, "yyyy-MM-dd"),
        label: format(date, "MMM d"),
        fullLabel: format(date, "MMM d, yyyy"),
        count: 0,
      };
    },
  );
  const dailyByKey = new Map(daily.map((point) => [point.key, point]));
  for (const date of validDates) {
    const point = dailyByKey.get(format(date, "yyyy-MM-dd"));
    if (point) point.count += 1;
  }

  const currentWeekStart = startOfWeek(today, { weekStartsOn: 0 });
  const weekly: DonationRequestTrendPoint[] = Array.from(
    { length: WEEKLY_BUCKETS },
    (_, index) => {
      const weekStart = subWeeks(
        currentWeekStart,
        WEEKLY_BUCKETS - 1 - index,
      );
      return {
        key: format(weekStart, "yyyy-MM-dd"),
        label: format(weekStart, "MMM d"),
        fullLabel: `Week of ${format(weekStart, "MMM d, yyyy")}`,
        count: 0,
      };
    },
  );
  const weeklyByKey = new Map(weekly.map((point) => [point.key, point]));
  for (const date of validDates) {
    const key = format(
      startOfWeek(date, { weekStartsOn: 0 }),
      "yyyy-MM-dd",
    );
    const point = weeklyByKey.get(key);
    if (point) point.count += 1;
  }

  const currentMonthStart = startOfMonth(today);
  const monthly: DonationRequestTrendPoint[] = Array.from(
    { length: MONTHLY_BUCKETS },
    (_, index) => {
      const monthStart = subMonths(
        currentMonthStart,
        MONTHLY_BUCKETS - 1 - index,
      );
      return {
        key: format(monthStart, "yyyy-MM"),
        label: format(monthStart, "MMM"),
        fullLabel: format(monthStart, "MMMM yyyy"),
        count: 0,
      };
    },
  );
  const monthlyByKey = new Map(monthly.map((point) => [point.key, point]));
  for (const date of validDates) {
    const point = monthlyByKey.get(format(date, "yyyy-MM"));
    if (point) point.count += 1;
  }

  return { daily, weekly, monthly };
}

export function getStatusCountTotal(
  counts: DonationRequestStatusCounts,
): number {
  return DONATION_REQUEST_STATUSES.reduce(
    (total, status) => total + counts[status],
    0,
  );
}
