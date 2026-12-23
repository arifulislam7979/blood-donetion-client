"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  FilePlus2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MapPin,
  RefreshCw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api-client";
import type { DonorContactResponse, PublicDonor } from "@/lib/donors";
import { cn } from "@/lib/utils";

type DonorContactDialogProps = {
  donor: PublicDonor;
  onClose: () => void;
};

type ContactState =
  | { status: "loading" }
  | { status: "ready"; email: string }
  | { status: "error"; message: string; requiresLogin: boolean };

type CopyState = "idle" | "copied" | "failed";

const primaryActionClassName =
  "h-11 w-full rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-600";

const secondaryActionClassName =
  "h-11 w-full rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-900 shadow-xs hover:border-stone-400 hover:bg-[#F7F7F2]";

function copyWithExecCommand(value: string): boolean {
  const previouslyFocused = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.setAttribute("aria-hidden", "true");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, value.length);

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  document.body.removeChild(textarea);
  if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
  return copied;
}

function readContactError(response: Response, body: DonorContactResponse | null) {
  if (response.status === 401) {
    return {
      message:
        body?.message ||
        "Your session has expired. Please sign in again to view donor contact details.",
      requiresLogin: true,
    };
  }

  if (response.status === 403) {
    return {
      message:
        body?.message || "This account cannot view donor contact details.",
      requiresLogin: false,
    };
  }

  if (response.status === 404) {
    return {
      message:
        body?.message || "This donor is no longer available for contact.",
      requiresLogin: false,
    };
  }

  return {
    message:
      body?.message ||
      body?.error ||
      "We couldn't load this donor's contact details. Please try again.",
    requiresLogin: false,
  };
}

export function DonorContactDialog({
  donor,
  onClose,
}: DonorContactDialogProps) {
  const [contactState, setContactState] = useState<ContactState>({
    status: "loading",
  });
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [requestVersion, setRequestVersion] = useState(0);
  const copyTimerRef = useRef<number | null>(null);

  const donorLocation = [donor.upazila, donor.district]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadDonorContact() {
      try {
        const response = await apiFetch(
          `/users/${encodeURIComponent(donor.id)}/contact`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );
        const body = (await response
          .json()
          .catch(() => null)) as DonorContactResponse | null;

        if (!isActive || controller.signal.aborted) return;

        const email = body?.data?.email;
        if (!response.ok || typeof email !== "string" || !email.trim()) {
          const failure = readContactError(response, body);
          setContactState({
            status: "error",
            message: failure.message,
            requiresLogin: failure.requiresLogin,
          });
          return;
        }

        setContactState({ status: "ready", email: email.trim() });
      } catch {
        if (!isActive || controller.signal.aborted) return;
        setContactState({
          status: "error",
          message:
            "We couldn't load this donor's contact details. Please check your connection and try again.",
          requiresLogin: false,
        });
      }
    }

    void loadDonorContact();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [donor.id, requestVersion]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function handleRetry() {
    setContactState({ status: "loading" });
    setCopyState("idle");
    setRequestVersion((version) => version + 1);
  }

  function resetCopyFeedbackSoon() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      copyTimerRef.current = null;
    }, 2500);
  }

  async function handleCopyEmail(email: string) {
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          setCopyState("copied");
        } catch {
          if (!copyWithExecCommand(email)) throw new Error("Copy failed.");
          setCopyState("copied");
        }
      } else if (copyWithExecCommand(email)) {
        setCopyState("copied");
      } else {
        throw new Error("Copy failed.");
      }
    } catch {
      setCopyState("failed");
    }

    resetCopyFeedbackSoon();
  }

  const copyFeedback =
    copyState === "copied"
      ? "Email copied to clipboard."
      : copyState === "failed"
        ? "Couldn't copy automatically. Select the email address to copy it."
        : "";

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto rounded-3xl border border-stone-300/80 bg-white p-0 text-stone-900 shadow-xl sm:max-w-lg">
        <div className="border-b border-stone-200/90 bg-[#EBECE4]/75 px-6 pt-6 pb-5">
          <div className="flex items-start gap-3.5 pr-7">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <DialogHeader className="min-w-0 gap-1.5">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
                Donor contact
              </p>
              <DialogTitle className="text-xl font-bold tracking-tight text-stone-950">
                Contact {donor.name}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-stone-600">
                Reach out directly to coordinate a blood donation. Contact
                details are only shared with signed-in BloodBridge members.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex min-w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-sm font-bold text-red-700">
              {donor.bloodGroup}
            </span>
            {donorLocation ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-stone-300/80 bg-white/85 px-2.5 py-1 text-xs font-medium text-stone-700">
                <MapPin className="size-3" aria-hidden="true" />
                {donorLocation}
              </span>
            ) : null}
          </div>
        </div>

        <div className="px-6 py-6">
          {contactState.status === "loading" ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col items-center rounded-2xl border border-stone-200 bg-[#F7F7F2] px-5 py-9 text-center"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl border border-stone-200 bg-white text-red-600">
                <LoaderCircle
                  className="size-5 animate-spin"
                  aria-hidden="true"
                />
              </span>
              <p className="mt-3 text-sm font-semibold text-stone-900">
                Fetching contact details...
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Verifying your session securely.
              </p>
            </div>
          ) : null}

          {contactState.status === "error" ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-red-600">
                  <AlertTriangle className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-red-950">
                    Contact details unavailable
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-red-800">
                    {contactState.message}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRetry}
                  className="h-10 rounded-xl border-red-200 bg-white px-3.5 text-sm font-semibold text-stone-800 hover:border-red-300 hover:bg-red-100/60"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Try again
                </Button>
                {contactState.requiresLogin ? (
                  <Link
                    href="/login"
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "h-10 rounded-xl bg-red-600 px-3.5 text-sm font-semibold text-white hover:bg-red-700"
                    )}
                  >
                    Login again
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}

          {contactState.status === "ready" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-stone-200 bg-[#F7F7F2] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-stone-500 uppercase">
                    Email address
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                    <LockKeyhole className="size-3" aria-hidden="true" />
                    Private to signed-in members
                  </span>
                </div>

                <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <a
                    href={`mailto:${contactState.email}`}
                    className="min-w-0 rounded-md text-base font-semibold break-all text-stone-950 transition-colors hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F2]"
                  >
                    {contactState.email}
                  </a>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleCopyEmail(contactState.email)}
                    className="h-10 shrink-0 rounded-xl border-stone-300 bg-white px-3.5 text-sm font-semibold text-stone-800 shadow-xs hover:border-stone-400 hover:bg-[#EBECE4]"
                  >
                    {copyState === "copied" ? (
                      <Check
                        className="size-4 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                    {copyState === "copied" ? "Copied" : "Copy Email"}
                  </Button>
                </div>

                <p
                  role="status"
                  aria-live="polite"
                  className={cn(
                    "mt-2 min-h-4 text-xs font-medium",
                    copyState === "failed"
                      ? "text-red-700"
                      : "text-emerald-700"
                  )}
                >
                  {copyFeedback}
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <a
                  href={`mailto:${contactState.email}`}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    primaryActionClassName
                  )}
                >
                  <Send className="size-4" aria-hidden="true" />
                  Send Email
                </a>
                <Link
                  href="/dashboard/create-donation-request"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    secondaryActionClassName
                  )}
                >
                  <FilePlus2 className="size-4" aria-hidden="true" />
                  Create Donation Request
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-start gap-2 border-t border-stone-200 bg-[#F7F7F2] px-6 py-3.5 text-xs leading-relaxed text-stone-600">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-stone-500"
            aria-hidden="true"
          />
          Use this email only to coordinate blood donation. Contact details are
          never included in public donor search results.
        </div>
      </DialogContent>
    </Dialog>
  );
}
