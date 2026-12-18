import { Skeleton } from "@/components/ui/skeleton";

type DashboardLoadingProps = {
  message?: string;
};

/**
 * Full-page shell skeleton shown while the Better Auth session is resolving.
 * Keeping the dashboard chrome on screen avoids a flash of the login page on
 * hard reloads of private routes.
 */
export function DashboardLoading({
  message = "Loading your dashboard",
}: DashboardLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="min-h-svh bg-[#EBECE4] text-stone-900"
    >
      <span className="sr-only">{message}...</span>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-r border-stone-400/35 bg-[#E2E1D8] md:flex xl:w-72"
      >
        <div className="flex h-[76px] items-center justify-center border-b border-stone-400/35 px-4 xl:justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-xl bg-stone-400/30" />
            <div className="hidden space-y-2 xl:block">
              <Skeleton className="h-4 w-28 bg-stone-400/30" />
              <Skeleton className="h-2.5 w-24 bg-stone-400/25" />
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-5 px-3 py-6 xl:px-4">
          <div className="space-y-2">
            <Skeleton className="mx-auto h-2.5 w-16 bg-stone-400/25 xl:mx-0 xl:ml-3" />
            <div className="space-y-2">
              {[0, 1, 2].map((item) => (
                <Skeleton
                  key={item}
                  className="mx-auto size-11 rounded-xl bg-stone-400/30 xl:mx-0 xl:h-11 xl:w-full"
                />
              ))}
            </div>
          </div>
          <div className="space-y-2 border-t border-stone-400/25 pt-5 xl:border-t-0 xl:pt-0">
            <Skeleton className="mx-auto h-2.5 w-20 bg-stone-400/25 xl:mx-0 xl:ml-3" />
            <div className="space-y-2">
              {[0, 1, 2].map((item) => (
                <Skeleton
                  key={item}
                  className="mx-auto size-11 rounded-xl bg-stone-400/25 xl:mx-0 xl:h-11 xl:w-full"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-stone-400/35 p-3 xl:p-4">
          <div className="flex items-center justify-center gap-3 xl:justify-start xl:rounded-2xl xl:bg-white/45 xl:p-2.5">
            <Skeleton className="size-10 rounded-full bg-stone-400/30" />
            <div className="hidden space-y-2 xl:block">
              <Skeleton className="h-3.5 w-24 bg-stone-400/30" />
              <Skeleton className="h-2.5 w-32 bg-stone-400/25" />
            </div>
          </div>
          <Skeleton className="mx-auto mt-3 size-11 rounded-xl bg-stone-400/25 xl:mx-0 xl:h-11 xl:w-full" />
        </div>
      </div>

      <div aria-hidden="true" className="md:pl-20 xl:pl-72">
        <div className="flex h-16 items-center justify-between border-b border-stone-300/70 px-4 md:hidden">
          <Skeleton className="size-11 rounded-xl bg-stone-300/50" />
          <Skeleton className="h-5 w-28 bg-stone-300/55" />
          <Skeleton className="size-9 rounded-full bg-stone-300/50" />
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10 xl:py-10">
          <div className="space-y-3">
            <Skeleton className="h-3 w-32 bg-stone-300/55" />
            <Skeleton className="h-8 w-56 bg-stone-300/60 sm:h-9 sm:w-64" />
            <Skeleton className="h-4 w-full max-w-xl bg-stone-300/45" />
          </div>

          <div className="mt-8 rounded-3xl border border-stone-300/60 bg-white/65 p-6 sm:p-8">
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

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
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
      </div>
    </div>
  );
}
