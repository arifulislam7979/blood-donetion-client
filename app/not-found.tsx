import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Compass,
  Droplet,
  Search,
  ShieldCheck,
} from "lucide-react";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Page Not Found",
  description:
    "The page you are looking for could not be found. Head back to BloodBridge home, search active donors, or browse pending donation requests.",
  noIndex: true,
});

const quickLinks = [
  {
    href: "/search-donors",
    label: "Search Donors",
    description: "Find active donors by blood group, district, and upazila.",
    icon: Search,
  },
  {
    href: "/donation-requests",
    label: "Pending Requests",
    description: "Browse open blood donation requests from families in need.",
    icon: ClipboardList,
  },
];

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#EBECE4] text-stone-900">
      {/* Subtle architectural backdrop matching the public home page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.08),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(28,25,23,0.05),transparent_40%)]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="BloodBridge home"
          className="flex items-center gap-2 rounded-lg font-bold tracking-tight text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EBECE4]"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-red-600 text-white shadow-sm">
            <Droplet className="size-5 fill-current" aria-hidden="true" />
          </span>
          <span className="text-lg">
            Blood<span className="text-red-600">Bridge</span>
          </span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-stone-600">
          <span className="size-1.5 rounded-full bg-red-600" aria-hidden="true" />
          Error 404
        </span>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <section
          aria-labelledby="not-found-title"
          className="w-full max-w-2xl rounded-3xl border border-stone-300/80 bg-white p-6 text-center shadow-[0_24px_70px_-48px_rgba(41,37,36,0.55)] sm:p-10"
        >
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-red-200/80 bg-red-50 text-red-600">
            <Compass className="size-8" aria-hidden="true" />
          </div>

          <p className="mt-5 text-[11px] font-bold tracking-[0.2em] text-red-700 uppercase">
            404 &middot; Page not found
          </p>

          <p
            aria-hidden="true"
            className="mt-2 text-6xl font-bold tracking-tight text-stone-950 sm:text-7xl"
          >
            4<span className="text-red-600">0</span>4
          </p>

          <h1
            id="not-found-title"
            className="mt-3 text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl"
          >
            We couldn&apos;t find that page
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
            The link may be broken, or the page may have moved. Let&apos;s get
            you back to finding blood donors and coordinating donations across
            Bangladesh.
          </p>

          <div className="mt-7 flex flex-col items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>

          <div className="mt-8 border-t border-stone-200/90 pt-6">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-stone-500 uppercase">
              Or jump straight to
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {quickLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex h-full items-start gap-3 rounded-2xl border border-stone-300/80 bg-[#F7F7F2] p-4 text-left transition hover:border-red-300 hover:bg-red-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition-colors group-hover:border-red-200 group-hover:text-red-600">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold text-stone-900">
                        {link.label}
                        <ArrowRight
                          className="size-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-red-600"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-stone-600">
                        {link.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-500">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
            Every drop connects a life.
          </p>
        </section>
      </main>
    </div>
  );
}
