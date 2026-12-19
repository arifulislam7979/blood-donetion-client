"use client";

import { useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
  UserCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useDashboardUser } from "@/components/dashboard/dashboard-user-context";
import { useUsersList } from "@/hooks/use-users-list";
import {
  getInitials,
  ROLE_LABELS,
  type AccountStatus,
  type DashboardRole,
} from "@/lib/dashboard-user";
import {
  buildPaginationMeta,
  DEFAULT_PAGE_SIZE,
} from "@/lib/pagination";
import {
  ACCOUNT_STATUS_FILTERS,
  ACCOUNT_STATUS_FILTER_LABELS,
  type AccountStatusFilter,
  type AdminUser,
  type AdminUserAction,
} from "@/lib/users";
import { cn } from "@/lib/utils";
import {
  ListEmptyState,
  ListErrorState,
  ListTableSkeleton,
} from "./list-states";
import { PaginationControls } from "./pagination-controls";
import { StatusFilter } from "./status-filter";

const STATUS_FILTER_OPTIONS = ACCOUNT_STATUS_FILTERS.map((value) => ({
  value,
  label: ACCOUNT_STATUS_FILTER_LABELS[value],
}));

const ROLE_BADGE_CLASS: Record<DashboardRole, string> = {
  donor: "border-stone-300 bg-stone-100 text-stone-700",
  volunteer: "border-sky-200 bg-sky-50 text-sky-800",
  admin: "border-red-200 bg-red-50 text-red-700",
};

const ROLE_ICONS: Record<DashboardRole, LucideIcon> = {
  donor: UserRound,
  volunteer: BadgeCheck,
  admin: ShieldCheck,
};

const ACTION_VERBS: Record<AdminUserAction, string> = {
  block: "blocked",
  unblock: "unblocked",
  "make-volunteer": "made a volunteer",
  "make-admin": "made an admin",
};

const SELF_ACTION_TITLE = "You cannot change your own role or account status.";

const FALLBACK_PAGINATION = buildPaginationMeta(1, DEFAULT_PAGE_SIZE, 0);

function RoleBadge({ role }: { role: DashboardRole }) {
  const Icon = ROLE_ICONS[role];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        ROLE_BADGE_CLASS[role],
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {ROLE_LABELS[role]}
    </span>
  );
}

function AccountStatusBadge({ status }: { status: AccountStatus }) {
  const isActive = status === "active";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        isActive
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-rose-200 bg-rose-50 text-rose-700",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          isActive ? "bg-emerald-500" : "bg-rose-500",
        )}
      />
      {isActive ? "Active" : "Blocked"}
    </span>
  );
}

function DismissButton({
  label,
  onDismiss,
}: {
  label: string;
  onDismiss: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onDismiss}
      aria-label={label}
      className="rounded-md p-0.5 text-current opacity-70 transition hover:opacity-100 focus-visible:ring-2 focus-visible:ring-red-600/30 focus-visible:outline-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}

function ActionButtonContent({
  showSpinner,
  icon,
  label,
}: {
  showSpinner: boolean;
  icon: ReactNode;
  label: string;
}) {
  return (
    <>
      {showSpinner ? (
        <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {label}
    </>
  );
}

export function AllUsersManager() {
  const currentUser = useDashboardUser();
  const {
    statusFilter,
    state,
    changeStatusFilter,
    changePage,
    retry,
    refresh,
  } = useUsersList();

  const [busyAction, setBusyAction] = useState<{
    id: string;
    action: AdminUserAction;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function handleStatusFilterChange(next: AccountStatusFilter) {
    setActionError(null);
    setFeedback(null);
    changeStatusFilter(next);
  }

  function handlePageChange(nextPage: number) {
    setActionError(null);
    setFeedback(null);
    changePage(nextPage);
  }

  function handleRetry() {
    setActionError(null);
    setFeedback(null);
    retry();
  }

  async function handleAction(user: AdminUser, action: AdminUserAction) {
    if (busyAction) return;

    setActionError(null);
    setFeedback(null);
    setBusyAction({ id: user.id, action });

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"}/users/${encodeURIComponent(user.id)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        },
      );
      const body = (await response.json().catch(() => null)) as {
        data?: { user?: AdminUser };
        message?: string;
      } | null;
      const updatedUser = body?.data?.user;

      if (!response.ok || !updatedUser) {
        setActionError(body?.message || "We couldn't update this user.");
        setBusyAction(null);
        return;
      }

      setFeedback(`${updatedUser.name} was ${ACTION_VERBS[action]}.`);
      setBusyAction(null);
      refresh();
    } catch {
      setActionError("We couldn't update this user. Please try again.");
      setBusyAction(null);
    }
  }

  const isBusy = busyAction !== null;

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
      <div className="flex flex-col gap-4 border-b border-stone-200/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
            Administration
          </p>
          <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
            All Users
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-stone-600">
            Review accounts, update roles, and block or restore access. Your own
            account and the last active admin stay protected.
          </p>
        </div>

        <StatusFilter
          id="all-users-status-filter"
          label="Status"
          value={statusFilter}
          options={STATUS_FILTER_OPTIONS}
          onChange={handleStatusFilterChange}
          disabled={state.status === "loading"}
        />
      </div>

      {feedback ? (
        <div
          role="status"
          className="mx-5 mt-4 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 sm:mx-6"
        >
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            {feedback}
          </span>
          <DismissButton
            label="Dismiss message"
            onDismiss={() => setFeedback(null)}
          />
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="mx-5 mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6"
        >
          <span>{actionError}</span>
          <DismissButton
            label="Dismiss error"
            onDismiss={() => setActionError(null)}
          />
        </div>
      ) : null}

      {state.status === "loading" ? (
        <ListTableSkeleton label="Loading users" rows={5} />
      ) : state.status === "error" ? (
        <ListErrorState
          title="We couldn't load users"
          message={state.message}
          onRetry={handleRetry}
        />
      ) : state.users.length === 0 ? (
        <ListEmptyState
          icon={UsersRound}
          title={
            statusFilter === "all"
              ? "No users found"
              : `No ${ACCOUNT_STATUS_FILTER_LABELS[statusFilter].toLowerCase()} users`
          }
          description={
            statusFilter === "all"
              ? "Registered BloodBridge accounts will appear here."
              : `No accounts currently match the ${ACCOUNT_STATUS_FILTER_LABELS[statusFilter].toLowerCase()} filter.`
          }
          action={
            statusFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleStatusFilterChange("all")}
                className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
              >
                Show all users
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse text-left">
            <caption className="sr-only">
              All registered BloodBridge users
            </caption>
            <thead>
              <tr className="border-b border-stone-200 bg-[#F7F7F2]">
                {["Avatar", "Email", "Name", "Role", "Status", "Actions"].map(
                  (heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-2.5 py-3 align-bottom text-[10px] leading-tight font-semibold tracking-[0.08em] text-stone-500 uppercase first:pl-5 last:pr-5"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {state.users.map((user) => {
                const isSelf = user.id === currentUser.id;
                const isRowBusy = busyAction?.id === user.id;
                const statusAction: AdminUserAction =
                  user.status === "active" ? "block" : "unblock";
                const statusActionLabel =
                  user.status === "active" ? "Block" : "Unblock";
                const isVolunteer = user.role === "volunteer";
                const isAdmin = user.role === "admin";
                const avatarUrl = user.image ?? user.avatar;

                return (
                  <tr
                    key={user.id}
                    className="border-b border-stone-200/80 align-middle transition-colors last:border-b-0 hover:bg-[#F7F7F2]/70"
                  >
                    <td className="px-2.5 py-4 pl-5">
                      <Avatar className="size-10 border border-white shadow-sm">
                        {avatarUrl ? (
                          <AvatarImage
                            src={avatarUrl}
                            alt={`${user.name} avatar`}
                            className="object-cover"
                          />
                        ) : null}
                        <AvatarFallback className="bg-stone-900 text-xs font-semibold text-white">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                    </td>
                    <td className="max-w-56 px-2.5 py-4">
                      {user.email ? (
                        <a
                          href={`mailto:${user.email}`}
                          title={user.email}
                          className="block truncate text-sm font-medium text-stone-800 transition-colors hover:text-red-700 hover:underline"
                        >
                          {user.email}
                        </a>
                      ) : (
                        <span className="text-sm text-stone-400">—</span>
                      )}
                    </td>
                    <td className="max-w-44 px-2.5 py-4">
                      <p className="flex items-center gap-2 text-sm font-semibold text-stone-950">
                        <span className="truncate" title={user.name}>
                          {user.name}
                        </span>
                        {isSelf ? (
                          <span className="inline-flex shrink-0 rounded-full border border-stone-300 bg-stone-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-stone-600 uppercase">
                            You
                          </span>
                        ) : null}
                      </p>
                    </td>
                    <td className="px-2.5 py-4">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-2.5 py-4">
                      <AccountStatusBadge status={user.status} />
                    </td>
                    <td className="px-2.5 py-4 pr-5">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleAction(user, statusAction)}
                          disabled={isSelf || isBusy}
                          title={isSelf ? SELF_ACTION_TITLE : undefined}
                          className={cn(
                            "h-8 rounded-lg px-2.5 text-xs font-semibold",
                            user.status === "active"
                              ? "border-red-200 bg-white text-red-700 hover:bg-red-50 hover:text-red-800"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900",
                          )}
                        >
                          <ActionButtonContent
                            showSpinner={
                              isRowBusy && busyAction.action === statusAction
                            }
                            icon={
                              user.status === "active" ? (
                                <Ban className="size-3.5" aria-hidden="true" />
                              ) : (
                                <UserCheck
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              )
                            }
                            label={statusActionLabel}
                          />
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            void handleAction(user, "make-volunteer")
                          }
                          disabled={isSelf || isBusy || isVolunteer}
                          title={
                            isSelf
                              ? SELF_ACTION_TITLE
                              : isVolunteer
                                ? "Already a volunteer"
                                : undefined
                          }
                          className="h-8 rounded-lg border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950"
                        >
                          <ActionButtonContent
                            showSpinner={
                              isRowBusy &&
                              busyAction.action === "make-volunteer"
                            }
                            icon={
                              <BadgeCheck
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            }
                            label="Make Volunteer"
                          />
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleAction(user, "make-admin")}
                          disabled={isSelf || isBusy || isAdmin}
                          title={
                            isSelf
                              ? SELF_ACTION_TITLE
                              : isAdmin
                                ? "Already an admin"
                                : undefined
                          }
                          className="h-8 rounded-lg border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-[#EBECE4] hover:text-stone-950"
                        >
                          <ActionButtonContent
                            showSpinner={
                              isRowBusy && busyAction.action === "make-admin"
                            }
                            icon={
                              <ShieldCheck
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            }
                            label="Make Admin"
                          />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PaginationControls
        pagination={
          state.status === "ready" ? state.pagination : FALLBACK_PAGINATION
        }
        onPageChange={handlePageChange}
        itemLabel="users"
        disabled={state.status !== "ready"}
      />
    </section>
  );
}
