import Link from "next/link";
import {
  ArrowRight,
  Droplet,
  HeartHandshake,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-[#EBECE4]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Content */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-red-700 shadow-xs">
              <Droplet className="h-3.5 w-3.5 fill-red-600 text-red-600" />
              <span>Every Drop Connects a Life</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Donate Blood, <span className="text-red-600">Save Lives</span>{" "}
              Across Every District.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
              BloodBridge connects verified blood donors with patients and
              families in urgent need. Search donors by blood group and
              location, post emergency requests, or register as a life-saving
              donor in minutes.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button
                size="lg"
                className="bg-red-600 text-white shadow-sm hover:bg-red-700"
              >
                <Link href="/register">
                  <HeartHandshake className="mr-2 h-4 w-4" />
                  Join as Donor
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="border-stone-300 bg-white/90 text-stone-900 hover:bg-white"
              >
                <Link href="/search-donors">
                  <Search className="mr-2 h-4 w-4" />
                  Search Donors
                </Link>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm text-stone-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-red-600" />
                <span>Verified Donor Directory</span>
              </div>
              <div className="flex items-center gap-2">
                <Droplet className="h-4 w-4 text-red-600" />
                <span>All 8 Blood Groups Supported</span>
              </div>
            </div>
          </div>

          {/* Right Highlight Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stone-200/90 bg-[#E2E1D8] p-6 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-stone-300/80 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
                    Quick Blood Groups
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-stone-900">
                    Find Matching Donors Fast
                  </h2>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                  <Droplet className="h-5 w-5 fill-current" />
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {BLOOD_GROUPS.map((group) => (
                  <Link
                    key={group}
                    href={`/search-donors?bloodGroup=${encodeURIComponent(group)}`}
                    className="flex flex-col items-center justify-center rounded-xl border border-stone-200 bg-white py-3 text-center transition hover:border-red-500 hover:bg-red-50/60"
                  >
                    <span className="text-base font-bold text-stone-900">
                      {group}
                    </span>
                    <span className="mt-0.5 text-[11px] text-stone-500">
                      Find
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-6 rounded-xl bg-white/85 p-4 text-sm text-stone-700">
                <p className="font-medium text-stone-900">
                  Need blood urgently for a patient?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Post a donation request from your dashboard or browse open
                  requests to coordinate directly.
                </p>
                <Link
                  href="/donation-requests"
                  className="mt-3 inline-flex items-center text-xs font-semibold text-red-600 hover:text-red-700"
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
