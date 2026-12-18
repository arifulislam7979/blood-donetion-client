import { Skeleton } from "@/components/ui/skeleton";


export function DashboardContentSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading page content...</span>

      <div
        aria-hidden="true"
        className="rounded-3xl border border-stone-300/60 bg-white/65 p-6 sm:p-8"
      >
        <div className="space-y-3">
          <Skeleton className="h-3 w-28 bg-stone-200" />
          <Skeleton className="h-8 w-64 max-w-full bg-stone-200" />
          <Skeleton className="h-4 w-full max-w-lg bg-stone-200/80" />
          <Skeleton className="h-4 w-2/3 max-w-md bg-stone-200/80" />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Skeleton className="h-11 w-40 rounded-xl bg-stone-200" />
          <Skeleton className="h-11 w-36 rounded-xl bg-stone-200/75" />
        </div>
      </div>

      <div aria-hidden="true" className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-stone-300/50 bg-white/60 p-6 lg:col-span-8">
          <Skeleton className="h-3 w-20 bg-stone-200" />
          <Skeleton className="mt-3 h-6 w-40 bg-stone-200" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-32 rounded-2xl bg-stone-200/70" />
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-stone-300/50 bg-white/60 p-6">
            <Skeleton className="h-3 w-20 bg-stone-200" />
            <Skeleton className="mt-3 h-6 w-36 bg-stone-200" />
            <div className="mt-6 space-y-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-lg bg-stone-200" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-2.5 w-16 bg-stone-200/80" />
                    <Skeleton className="h-3.5 w-28 bg-stone-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Skeleton className="h-40 rounded-3xl bg-[#E2E1D8]/80" />
        </div>
      </div>
    </div>
  );
}
