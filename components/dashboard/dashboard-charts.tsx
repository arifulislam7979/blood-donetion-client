"use client";

import { useMemo, useState } from "react";
import { Activity, Droplets } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { getStatusCountTotal } from "@/lib/dashboard-analytics";
import {
  DONATION_REQUEST_STATUSES,
  DONATION_REQUEST_STATUS_LABELS,
  type DonationRequestStatus,
  type DonationRequestTrendPeriod,
  type StaffAnalytics,
  type StaffStats,
} from "@/lib/donation-requests";
import { cn } from "@/lib/utils";

const TREND_PERIOD_OPTIONS: readonly {
  value: DonationRequestTrendPeriod;
  label: string;
}[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const PERIOD_DESCRIPTION: Record<DonationRequestTrendPeriod, string> = {
  daily: "created in the last 14 days",
  weekly: "created in the last 8 weeks",
  monthly: "created in the last 6 months",
};

const TREND_CONFIG = {
  count: {
    label: "Requests",
    color: "#dc2626",
  },
} satisfies ChartConfig;

const STATUS_COLORS: Record<DonationRequestStatus, string> = {
  pending: "#d97706",
  inprogress: "#0284c7",
  done: "#059669",
  canceled: "#78716c",
};

const STATUS_CONFIG = {
  pending: {
    label: DONATION_REQUEST_STATUS_LABELS.pending,
    color: STATUS_COLORS.pending,
  },
  inprogress: {
    label: DONATION_REQUEST_STATUS_LABELS.inprogress,
    color: STATUS_COLORS.inprogress,
  },
  done: {
    label: DONATION_REQUEST_STATUS_LABELS.done,
    color: STATUS_COLORS.done,
  },
  canceled: {
    label: DONATION_REQUEST_STATUS_LABELS.canceled,
    color: STATUS_COLORS.canceled,
  },
} satisfies ChartConfig;

function TrendEmptyState() {
  return (
    <div className="mt-5 flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-[#F7F7F2] px-5 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-600">
        <Activity className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
        No donation requests yet
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600">
        As soon as requests are created, daily, weekly, and monthly trends will
        appear here.
      </p>
    </div>
  );
}

function StatusEmptyState() {
  return (
    <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-[#F7F7F2] px-5 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-600">
        <Droplets className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
        No status data yet
      </h3>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
        Status totals will appear once the first donation request is created.
      </p>
    </div>
  );
}

function DonationRequestTrendCard({
  stats,
  analytics,
}: {
  stats: StaffStats;
  analytics: StaffAnalytics;
}) {
  const [period, setPeriod] = useState<DonationRequestTrendPeriod>("daily");
  const points = analytics.trends[period];
  const periodTotal = useMemo(
    () => points.reduce((sum, point) => sum + point.count, 0),
    [points],
  );
  const hasRequests = stats.totalRequests > 0;

  return (
    <section className="flex flex-col overflow-hidden rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)] sm:p-6 lg:col-span-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
            Request activity
          </p>
          <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
            Donation request trend
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-stone-600">
            Requests created over time. Switch between daily, weekly, and
            monthly views to spot changes in demand.
          </p>
        </div>

        <div
          role="group"
          aria-label="Trend period"
          className="inline-flex w-fit shrink-0 rounded-xl border border-stone-300/80 bg-[#EBECE4] p-1"
        >
          {TREND_PERIOD_OPTIONS.map((option) => {
            const isActive = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                disabled={!hasRequests}
                onClick={() => setPeriod(option.value)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-red-600/25 disabled:cursor-not-allowed disabled:opacity-60",
                  isActive
                    ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-300/70"
                    : "text-stone-500 hover:text-stone-800",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {!hasRequests ? (
        <TrendEmptyState />
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-2xl font-bold tracking-tight text-stone-950 tabular-nums">
              {periodTotal.toLocaleString("en-US")}
            </span>
            <span className="text-xs text-stone-500">
              {PERIOD_DESCRIPTION[period]}
            </span>
            {periodTotal === 0 ? (
              <span className="rounded-full border border-stone-200 bg-[#F7F7F2] px-2 py-0.5 text-[11px] font-medium text-stone-500">
                No requests in this period
              </span>
            ) : null}
          </div>

          <ChartContainer
            config={TREND_CONFIG}
            className="mt-3 h-[250px] w-full sm:h-[290px]"
          >
            <AreaChart
              data={points}
              margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#dc2626" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="#E2E1D8"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={18}
                interval="preserveStartEnd"
                tick={{ fill: "#78716c", fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={36}
                tick={{ fill: "#78716c", fontSize: 11 }}
              />
              <ChartTooltip
                cursor={{ stroke: "#d6d5ca", strokeWidth: 1 }}
                content={
                  <ChartTooltipContent
                    indicator="line"
                    labelFormatter={(_label, payload) => {
                      const point = payload?.[0]?.payload as
                        | { fullLabel?: string }
                        | undefined;
                      return point?.fullLabel ?? "";
                    }}
                  />
                }
              />
              <Area
                type="monotone"
                dataKey="count"
                name="Requests"
                stroke="var(--color-count)"
                strokeWidth={2}
                fill="url(#trendFill)"
                dot={false}
                activeDot={{
                  r: 4,
                  stroke: "#ffffff",
                  strokeWidth: 2,
                  fill: "#dc2626",
                }}
              />
            </AreaChart>
          </ChartContainer>
        </>
      )}
    </section>
  );
}

function RequestStatusCard({ analytics }: { analytics: StaffAnalytics }) {
  const total = getStatusCountTotal(analytics.statusCounts);
  const statusData = useMemo(
    () =>
      DONATION_REQUEST_STATUSES.map((status) => ({
        status,
        label: DONATION_REQUEST_STATUS_LABELS[status],
        count: analytics.statusCounts[status] ?? 0,
        color: STATUS_COLORS[status],
      })),
    [analytics.statusCounts],
  );

  return (
    <section className="flex flex-col overflow-hidden rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)] sm:p-6 lg:col-span-4">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
          Status overview
        </p>
        <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
          Requests by status
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-stone-600">
          A compact snapshot of where every request currently stands.
        </p>
      </div>

      {total === 0 ? (
        <StatusEmptyState />
      ) : (
        <>
          <div className="relative mx-auto mt-4 w-full max-w-[230px]">
            <ChartContainer
              config={STATUS_CONFIG}
              className="aspect-square h-[210px] w-full"
            >
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent nameKey="status" hideLabel />
                  }
                />
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="status"
                  innerRadius="66%"
                  outerRadius="92%"
                  paddingAngle={2}
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {statusData.map((item) => (
                    <Cell key={item.status} fill={item.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tracking-tight text-stone-950 tabular-nums">
                {total.toLocaleString("en-US")}
              </span>
              <span className="text-[10px] font-semibold tracking-[0.16em] text-stone-500 uppercase">
                Total
              </span>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {statusData.map((item) => {
              const percentage = total > 0 ? (item.count / total) * 100 : 0;
              return (
                <div
                  key={item.status}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-[#F7F7F2] px-3 py-2"
                >
                  <dt className="flex items-center gap-2 text-xs font-medium text-stone-700">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                  </dt>
                  <dd className="flex items-baseline gap-1.5 text-xs font-semibold text-stone-900 tabular-nums">
                    {item.count.toLocaleString("en-US")}
                    <span className="font-normal text-stone-500">
                      {Math.round(percentage)}%
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </>
      )}
    </section>
  );
}

export function DashboardStaffCharts({
  stats,
  analytics,
}: {
  stats: StaffStats;
  analytics: StaffAnalytics;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <DonationRequestTrendCard stats={stats} analytics={analytics} />
      <RequestStatusCard analytics={analytics} />
    </div>
  );
}
