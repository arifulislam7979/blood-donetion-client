"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  Droplet,
  HeartHandshake,
  House,
  LockKeyhole,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  findDashboardNavItem,
  getDashboardNavGroups,
} from "@/constants/dashboard-nav";
import { useDashboardSession } from "@/hooks/use-dashboard-session";
import { authClient } from "@/lib/auth-client";
import {
  getInitials,
  ROLE_LABELS,
  ROLE_WORKSPACE_LABELS,
  type DashboardRole,
} from "@/lib/dashboard-user";
import { cn } from "@/lib/utils";
import { AccountBlockedCard } from "./account-blocked-card";
import { DashboardLoading } from "./dashboard-loading";
import { DashboardSessionError } from "./dashboard-session-error";
import { DashboardSidebarContent } from "./dashboard-sidebar-content";
import { DashboardUserProvider } from "./dashboard-user-context";

function RoleGlyph({
  role,
  className,
}: {
  role: DashboardRole;
  className?: string;
}) {
  if (role === "admin") {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }
  if (role === "volunteer") {
    return <BadgeCheck className={className} aria-hidden="true" />;
  }
  return <HeartHandshake className={className} aria-hidden="true" />;
}

function RoleRestrictedState({ role }: { role: DashboardRole }) {
  const roleLabel = ROLE_LABELS[role].toLowerCase();
  const roleArticle = role === "admin" ? "an" : "a";

  return (
    <section className="rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-700">
        <LockKeyhole className="size-5" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-xl font-semibold tracking-tight text-stone-950">
        This page isn&apos;t available for your role
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
        You&apos;re signed in as {roleArticle} {roleLabel}. The links
        in your sidebar only include the areas your account can use. If you
        think your role should be different, ask a BloodBridge admin to review
        it.
      </p>
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants(),
          "mt-6 h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700",
        )}
      >
        Back to overview
      </Link>
    </section>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, error, refetch } = useDashboardSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    if (isSigningOut) return;

    setSignOutError(null);
    setIsSigningOut(true);

    try {
      const { error: signOutRequestError } = await authClient.signOut();

      if (signOutRequestError) {
        setSignOutError(
          signOutRequestError.message ||
            "We couldn't sign you out. Please try again.",
        );
        setIsSigningOut(false);
        return;
      }

      setMobileMenuOpen(false);
      router.replace("/login");
      router.refresh();
    } catch {
      setSignOutError("We couldn't sign you out. Please try again.");
      setIsSigningOut(false);
    }
  }, [isSigningOut, router]);

  // Wait for Better Auth to settle before making any routing decision. A hard
  // reload of a private route shows the shell skeleton, never a login bounce.
  if (isPending) {
    return <DashboardLoading />;
  }

  if (error && !user) {
    return <DashboardSessionError onRetry={() => refetch()} />;
  }

  if (!user) {
    return <DashboardLoading message="Redirecting to sign in" />;
  }

  if (user.status === "blocked") {
    return <AccountBlockedCard user={user} />;
  }

  const groups = getDashboardNavGroups(user.role);
  const pageItem = findDashboardNavItem(pathname);
  const isAllowed =
    !pageItem ||
    groups.some((group) =>
      group.items.some((item) => item.href === pageItem.href),
    );
  const pageTitle = pageItem?.label ?? "Dashboard";
  const pageDescription = isAllowed
    ? (pageItem?.description ?? "Your private BloodBridge workspace.")
    : "This page isn't available for your role.";

  return (
    <DashboardUserProvider user={user}>
      <div className="min-h-svh bg-[#EBECE4] text-stone-900 selection:bg-red-600 selection:text-white">
        {/* Tablet icon rail (md) that expands into the desktop sidebar (xl). */}
        <aside
          aria-label="Dashboard sidebar"
          className="fixed inset-y-0 left-0 z-40 hidden w-20 border-r border-stone-400/35 shadow-[8px_0_30px_-24px_rgba(41,37,36,0.35)] md:block xl:w-72"
        >
          <DashboardSidebarContent
            user={user}
            groups={groups}
            pathname={pathname}
            mode="responsive"
            onSignOut={handleSignOut}
            isSigningOut={isSigningOut}
            signOutError={signOutError}
          />
        </aside>

        {/* Mobile off-canvas drawer. */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="w-[19rem]! max-w-[86vw]! gap-0 border-r-0 bg-[#E2E1D8] p-0 text-stone-900 sm:max-w-[19rem]!"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Dashboard menu</SheetTitle>
              <SheetDescription>
                Navigate your private BloodBridge workspace.
              </SheetDescription>
            </SheetHeader>
            <DashboardSidebarContent
              user={user}
              groups={groups}
              pathname={pathname}
              mode="full"
              onNavigate={closeMobileMenu}
              onClose={closeMobileMenu}
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
              signOutError={signOutError}
            />
          </SheetContent>
        </Sheet>

        <div className="flex min-h-svh flex-col md:pl-20 xl:pl-72">
          {/*
            Mobile-only utility strip: just the drawer trigger, brand and
            profile avatar. There is intentionally no top navbar on tablet or
            desktop.
          */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-300/70 bg-[#EBECE4]/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-[#EBECE4]/85 md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open dashboard menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex size-11 items-center justify-center rounded-xl border border-stone-300/80 bg-white/70 text-stone-800 shadow-xs transition-colors hover:bg-white focus-visible:ring-3 focus-visible:ring-red-600/30 focus-visible:outline-none"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg text-base font-bold tracking-tight text-stone-950 outline-none focus-visible:ring-3 focus-visible:ring-red-600/30"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-red-600 text-white">
                <Droplet className="size-4 fill-current" aria-hidden="true" />
              </span>
              <span>
                Blood<span className="text-red-600">Bridge</span>
              </span>
            </Link>

            <Link
              href="/dashboard/profile"
              aria-label="Open your profile"
              className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-red-600/35"
            >
              <Avatar className="size-9 border border-white shadow-sm">
                {user.image ? (
                  <AvatarImage
                    src={user.image}
                    alt=""
                    className="object-cover"
                  />
                ) : null}
                <AvatarFallback className="bg-stone-900 text-xs font-semibold text-white">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </Link>
          </header>

          <main className="flex-1">
            <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10 xl:py-10">
              <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-red-700 uppercase">
                    {ROLE_WORKSPACE_LABELS[user.role]}
                  </p>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">
                    {pageTitle}
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
                    {pageDescription}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:justify-end">
                  <Badge
                    variant="outline"
                    className="h-8 gap-1.5 rounded-full border-stone-300/85 bg-white/65 px-3 text-xs font-semibold text-stone-700"
                  >
                    <RoleGlyph
                      role={user.role}
                      className="size-3.5 text-red-600"
                    />
                    {ROLE_LABELS[user.role]}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="h-8 gap-1.5 rounded-full border-emerald-200 bg-emerald-50/80 px-3 text-xs font-semibold text-emerald-800"
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-500"
                    />
                    Active account
                  </Badge>
                </div>
              </header>

              <div className="mt-7 sm:mt-8">
                {isAllowed ? children : <RoleRestrictedState role={user.role} />}
              </div>
            </div>
          </main>

          <footer className="mt-auto border-t border-stone-300/60">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 xl:px-10">
              <p>BloodBridge operations desk · Private workspace</p>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 self-start rounded-md font-medium text-stone-600 transition-colors hover:text-red-700 focus-visible:ring-3 focus-visible:ring-red-600/30 focus-visible:outline-none sm:self-auto"
              >
                <House className="size-3.5" aria-hidden="true" />
                BloodBridge home
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </DashboardUserProvider>
  );
}
