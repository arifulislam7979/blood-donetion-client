import { Droplet } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#EBECE4] px-4 text-stone-900"
    >
      <div className="flex flex-col items-center rounded-3xl border border-stone-300/80 bg-white px-8 py-7 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
        <div className="relative flex size-14 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-red-600/20" />
          <div className="relative flex size-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
            <Droplet className="size-7 animate-pulse" aria-hidden="true" />
          </div>
        </div>

        <p className="mt-4 text-sm font-semibold tracking-tight text-stone-950">
          Loading BloodBridge...
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Preparing donor &amp; request data
        </p>
      </div>
    </div>
  );
}