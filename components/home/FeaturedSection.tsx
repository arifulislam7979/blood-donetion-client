import Link from "next/link";
import {
  ArrowRight,
  HandCoins,
  Search,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

type FeaturedCapability = {
  icon: LucideIcon;
  title: string;
  description: string;
  highlights: readonly string[];
  href: string;
  linkLabel: string;
};

const FEATURED_CAPABILITIES: readonly FeaturedCapability[] = [
  {
    icon: Search,
    title: "Instant Donor Matching",
    description:
      "Search verified donors by blood group, district, and upazila to reach the right match without delay.",
    highlights: [
      "Filter across all 8 blood groups",
      "District and upazila coverage",
    ],
    href: "/search-donors",
    linkLabel: "Search donors",
  },
  {
    icon: ShieldCheck,
    title: "Verified Request Tracking",
    description:
      "Post an emergency request and follow every status update from pending to completed in one place.",
    highlights: [
      "Clear request status flow",
      "Donor and volunteer coordination",
    ],
    href: "/donation-requests",
    linkLabel: "View donation requests",
  },
  {
    icon: HandCoins,
    title: "Emergency Funding Support",
    description:
      "Help patients cover urgent blood-related costs through transparent, community-backed funding.",
    highlights: [
      "Community-funded contributions",
      "Transparent funding history",
    ],
    href: "/funding",
    linkLabel: "Support a patient",
  },
];

const focusRingClassName =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export default function FeaturedSection() {
  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="relative overflow-hidden border-b border-stone-300/70 bg-[#EBECE4]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.06),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(28,25,23,0.05),transparent_45%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-red-700 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            <span>Built for Faster Blood Support</span>
          </div>

          <h2
            id="featured-heading"
            className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl"
          >
            Everything you need to{" "}
            <span className="text-red-600">respond with confidence</span>.
          </h2>

          <p className="max-w-2xl text-base leading-relaxed text-stone-600">
            BloodBridge brings donor discovery, verified request tracking, and
            emergency funding into one coordinated workspace for donors,
            volunteers, and families.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {FEATURED_CAPABILITIES.map((capability, index) => {
            const Icon = capability.icon;

            return (
              <article
                key={capability.title}
                className="group flex h-full flex-col rounded-2xl border border-stone-300/80 bg-white p-6 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-red-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[11px] font-bold tracking-[0.18em] text-stone-400"
                  >
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold tracking-tight text-stone-900">
                  {capability.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {capability.description}
                </p>

                <ul className="mt-4 space-y-2 text-sm text-stone-700">
                  {capability.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={capability.href}
                  className={`mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-red-600 transition-colors hover:text-red-700 ${focusRingClassName}`}
                >
                  {capability.linkLabel}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
