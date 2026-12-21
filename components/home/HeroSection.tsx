import Link from "next/link";
import {
  ArrowRight,
  Droplet,
  HeartHandshake,
  Search,
  ShieldCheck,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-stone-300/70 bg-[#EBECE4]">
      {/* Subtle architectural backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.08),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(28,25,23,0.05),transparent_40%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Content */}
          <div className="space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-red-700 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-red-600" />
              <span>Every Drop Connects a Life</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Donate Blood, <span className="text-red-600">Save Lives</span>{" "}
                Across Every District.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
                BloodBridge connects verified blood donors with patients and
                families in urgent need. Search donors by blood group and
                location, post emergency requests, or register as a donor in
                minutes.
              </p>
            </div>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5">
              <Button
                size="lg"
                className="h-12 rounded-xl bg-red-600 px-6 font-semibold text-white shadow-sm transition hover:bg-red-700"
              >
                <Link href="/register" className="inline-flex items-center">
                  <HeartHandshake className="mr-2 h-4 w-4" />
                  Join as Donor
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-stone-300 bg-white/90 px-6 font-semibold text-stone-900 transition hover:border-stone-400 hover:bg-white"
              >
                <Link
                  href="/search-donors"
                  className="inline-flex items-center"
                >
                  <Search className="mr-2 h-4 w-4 text-stone-700" />
                  Search Donors
                </Link>
              </Button>
            </div>

            {/* Trust Strip */}
            <div className="grid grid-cols-1 gap-3 border-t border-stone-300/70 pt-5 text-sm text-stone-700 sm:grid-cols-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-red-600" />
                <span className="font-medium">Verified Donor Directory</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Droplet className="h-4 w-4 shrink-0 text-red-600" />
                <span className="font-medium">All 8 Blood Groups</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-red-600" />
                <span className="font-medium">Fast Request Coordination</span>
              </div>
            </div>
          </div>

          {/* Right Highlight Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stone-300/80 bg-[#E2E1D8] p-6 shadow-sm sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-4 border-b border-stone-300/80 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-600">
                    Quick Blood Groups
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-stone-900">
                    Find Matching Donors Fast
                  </h2>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
                  <Droplet className="h-5 w-5 fill-current" />
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {BLOOD_GROUPS.map((group) => (
                  <Link
                    key={group}
                    href={`/search-donors?bloodGroup=${encodeURIComponent(group)}`}
                    className="group flex flex-col items-center justify-center rounded-xl border border-stone-200/90 bg-white py-3 text-center transition duration-150 hover:-translate-y-0.5 hover:border-red-500 hover:bg-red-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <span className="text-base font-bold text-stone-900 group-hover:text-red-700">
                      {group}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium text-stone-500 group-hover:text-red-600">
                      Search
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-stone-200/80 bg-white/90 p-4">
                <p className="text-sm font-semibold text-stone-900">
                  Need blood urgently for a patient?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Browse open donation requests or submit a request from your
                  dashboard to coordinate directly.
                </p>
                <Link
                  href="/donation-requests"
                  className="mt-3 inline-flex items-center text-xs font-semibold text-red-600 transition hover:text-red-700"
                >
                  View Donation Requests
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
