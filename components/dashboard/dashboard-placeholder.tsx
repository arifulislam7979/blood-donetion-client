import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DashboardPlaceholderProps = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  highlights: readonly string[];
  note: string;
  backHref?: string;
  backLabel?: string;
};

export function DashboardPlaceholder({
  icon: Icon,
  eyebrow,
  title,
  description,
  highlights,
  note,
  backHref = "/dashboard",
  backLabel = "Back to overview",
}: DashboardPlaceholderProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="relative overflow-hidden rounded-3xl border border-stone-300/70 bg-white p-6 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-8 lg:col-span-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-[#EBECE4]/80"
        />

        <span className="relative flex size-12 items-center justify-center rounded-2xl bg-[#E2E1D8] text-stone-900">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <p className="relative mt-5 text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
          {eyebrow}
        </p>
        <h2 className="relative mt-2 max-w-xl text-2xl font-bold tracking-tight text-stone-950">
          {title}
        </h2>
        <p className="relative mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
          {description}
        </p>

        <ul className="relative mt-6 grid gap-3 sm:grid-cols-2">
          {highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex items-start gap-2.5 rounded-2xl border border-stone-200/90 bg-[#F7F7F2] px-4 py-3 text-sm leading-relaxed text-stone-700"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
                <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span>{highlight}</span>
            </li>
          ))}
        </ul>

        <Link
          href={backHref}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "mt-7 h-11 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4] hover:text-stone-950",
          )}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>
      </section>

      <aside className="relative overflow-hidden rounded-3xl border border-stone-400/30 bg-[#E2E1D8] p-6 lg:col-span-4">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-10 size-32 rounded-full border-[16px] border-white/30"
        />
        <p className="relative text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
          Workspace note
        </p>
        <h2 className="relative mt-2 text-lg font-semibold tracking-tight text-stone-950">
          Built for calm coordination.
        </h2>
        <p className="relative mt-3 text-sm leading-relaxed text-stone-700">
          {note}
        </p>
        <div className="relative mt-6 rounded-2xl border border-white/60 bg-white/55 p-4 text-xs leading-relaxed text-stone-600">
          The dashboard shell, role-based navigation and session handling are
          active. Live records and actions will appear in this space as each
          feature is connected.
        </div>
      </aside>
    </div>
  );
}
