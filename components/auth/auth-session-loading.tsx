import { LoaderCircle } from "lucide-react";

export function AuthSessionLoading({
  message = "Checking your session...",
}: {
  message?: string;
}) {
  return (
    <div className="bg-page-pro flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 rounded-2xl border border-stone-200/90 bg-white px-8 py-7 text-center shadow-sm"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-stone-700">{message}</p>
      </div>
    </div>
  );
}
