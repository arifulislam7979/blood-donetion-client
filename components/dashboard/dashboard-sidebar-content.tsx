"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CircleAlert,
  Droplet,
  House,
  LoaderCircle,
  LogOut,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  isDashboardNavItemActive,
  type DashboardNavGroup,
} from "@/constants/dashboard-nav";
import {
  getInitials,
  ROLE_LABELS,
  type DashboardUser,
} from "@/lib/dashboard-user";
import { cn } from "@/lib/utils";

type DashboardSidebarContentProps = {
  user: DashboardUser;
  groups: readonly DashboardNavGroup[];
  pathname: string;
  /**
   * "responsive" is the persistent tablet rail (icon-only) that expands into
   * the full desktop sidebar at xl. "full" is used inside the mobile drawer.
   */
  mode: "responsive" | "full";
  onNavigate?: () => void;
  onClose?: () => void;
  onSignOut: () => void;
  isSigningOut: boolean;
  signOutError: string | null;
};

export function DashboardSidebarContent({
  user,
  groups,
  pathname,
  mode,
  onNavigate,
  onClose,
  onSignOut,
  isSigningOut,
  signOutError,
}: DashboardSidebarContentProps) {
  const isFull = mode === "full";
  const labelVisibility = isFull ? "inline" : "hidden xl:inline";
  const expandedOnly = isFull ? "block" : "hidden xl:block";
  const rowJustify = isFull
    ? "justify-start"
    : "justify-center xl:justify-start";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#E2E1D8] text-stone-900">
      <div
        className={cn(
          "flex h-[76px] shrink-0 items-center gap-2 border-b border-stone-400/35 px-4",
          isFull ? "justify-between" : "justify-center xl:justify-between",
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="BloodBridge home"
          className={cn(
            "flex min-w-0 items-center gap-3 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-red-600/35",
            rowJustify,
          )}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-[0_8px_18px_-8px_rgba(185,28,28,0.9)]">
            <Droplet className="size-5 fill-current" aria-hidden="true" />
          </span>
          <span className={cn("min-w-0", expandedOnly)}>
            <span className="block text-[17px] leading-none font-bold tracking-tight text-stone-950">
              Blood<span className="text-red-600">Bridge</span>
            </span>
            <span className="mt-2 block text-[10px] font-semibold tracking-[0.2em] text-stone-500 uppercase">
              Operations desk
            </span>
          </span>
        </Link>

        {isFull && onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dashboard menu"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-white/65 hover:text-stone-950 focus-visible:ring-3 focus-visible:ring-red-600/35 focus-visible:outline-none"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Dashboard navigation"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-5 xl:px-4"
      >
        {groups.map((group, groupIndex) => (
          <div
            key={group.id}
            className={cn(
              groupIndex > 0 &&
                (isFull
                  ? "mt-6"
                  : "mt-5 border-t border-stone-400/30 pt-5 xl:mt-7 xl:border-t-0 xl:pt-0"),
            )}
          >
            <p
              className={cn(
                "mb-2 items-center px-3 text-[11px] font-semibold tracking-[0.16em] text-stone-500 uppercase",
                isFull ? "flex" : "hidden xl:flex",
              )}
            >
              {group.label}
            </p>

            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = isDashboardNavItemActive(pathname, item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      aria-label={item.label}
                      title={isFull ? undefined : item.label}
                      className={cn(
                        "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-red-600/35 xl:px-3.5",
                        rowJustify,
                        isActive
                          ? "bg-red-600 text-white shadow-[0_10px_24px_-12px_rgba(185,28,28,0.9)]"
                          : "text-stone-700 hover:bg-white/70 hover:text-stone-950",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-[18px] shrink-0",
                          isActive
                            ? "text-white"
                            : "text-stone-500 group-hover:text-stone-900",
                        )}
                        strokeWidth={isActive ? 2.2 : 2}
                        aria-hidden="true"
                      />
                      <span className={cn("truncate", labelVisibility)}>
                        {item.label}
                      </span>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "ml-auto size-1.5 shrink-0 rounded-full bg-white/90",
                            expandedOnly,
                          )}
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className={cn(
          "shrink-0 border-t border-stone-400/35 p-3 xl:p-4",
          isFull && "p-4",
        )}
      >
        <div
          className={cn(
            "mb-3 flex items-center gap-3 rounded-2xl bg-white/60 p-2.5",
            isFull
              ? "flex"
              : "justify-center bg-transparent p-0 xl:justify-start xl:bg-white/60 xl:p-2.5",
          )}
        >
          <Avatar className="size-10 shrink-0 border border-white/80 shadow-sm">
            {user.image ? (
              <AvatarImage src={user.image} alt="" className="object-cover" />
            ) : null}
            <AvatarFallback className="bg-stone-900 text-xs font-semibold text-white">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className={cn("min-w-0 flex-1", expandedOnly)}>
            <p className="truncate text-sm font-semibold text-stone-950">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-stone-500">
              {user.email || `${ROLE_LABELS[user.role]} account`}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Link
            href="/"
            onClick={onNavigate}
            aria-label="Back to home"
            title={isFull ? undefined : "Back to home"}
            className={cn(
              "flex h-11 w-full items-center gap-3 rounded-xl border border-stone-400/40 bg-white/45 px-3 text-sm font-medium text-stone-700 outline-none transition-colors hover:bg-white/80 hover:text-stone-950 focus-visible:ring-3 focus-visible:ring-red-600/35 xl:px-3.5",
              rowJustify,
            )}
          >
            <House
              className="size-[18px] shrink-0 text-stone-500"
              aria-hidden="true"
            />
            <span className={labelVisibility}>Back to home</span>
            <ArrowUpRight
              className={cn("ml-auto size-4 text-stone-400", expandedOnly)}
              aria-hidden="true"
            />
          </Link>

          <Button
            type="button"
            variant="ghost"
            onClick={onSignOut}
            disabled={isSigningOut}
            aria-label="Sign out"
            title={isFull ? undefined : "Sign out"}
            className={cn(
              "h-11 w-full gap-3 rounded-xl px-3 text-sm font-medium text-stone-700 hover:bg-white/80 hover:text-red-700 xl:px-3.5",
              rowJustify,
            )}
          >
            {isSigningOut ? (
              <LoaderCircle
                className="size-[18px] shrink-0 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LogOut className="size-[18px] shrink-0" aria-hidden="true" />
            )}
            <span className={labelVisibility}>
              {isSigningOut ? "Signing out..." : "Sign out"}
            </span>
          </Button>
        </div>

        {signOutError ? (
          <div
            role="alert"
            title={isFull ? undefined : signOutError}
            className={cn(
              "mt-2 rounded-lg border border-red-200 bg-red-50 text-xs leading-relaxed font-medium text-red-700",
              isFull
                ? "px-3 py-2"
                : "flex items-center justify-center p-2 xl:block xl:px-3 xl:py-2",
            )}
          >
            {!isFull ? (
              <CircleAlert
                className="size-4 shrink-0 xl:hidden"
                aria-hidden="true"
              />
            ) : null}
            <span className={isFull ? "block" : "hidden xl:block"}>
              {signOutError}
            </span>
            {!isFull ? (
              <span className="sr-only xl:hidden">{signOutError}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
