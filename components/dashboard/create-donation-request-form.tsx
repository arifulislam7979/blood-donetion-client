"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Droplet,
  FilePlus2,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  MessageSquareText,
  RotateCcw,
  Send,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DISTRICTS,
  getUpazilasForDistrict,
} from "@/constants/locations";
import {
  BLOOD_GROUPS,
  parseDonationRequestFields,
  type BloodGroup,
  type DonationRequest,
} from "@/lib/donation-requests";
import { useDashboardUser } from "./dashboard-user-context";

const inputClassName =
  "h-11 rounded-xl border-stone-300 bg-white px-3.5 text-sm text-stone-900 transition placeholder:text-stone-400 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-[#F3F2EC] disabled:text-stone-600 disabled:opacity-100";

const selectClassName =
  "h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-[#F3F2EC] disabled:text-stone-600";

const readOnlyClassName =
  "h-11 cursor-not-allowed rounded-xl border-stone-200 bg-[#F3F2EC] px-3.5 text-sm text-stone-600 opacity-100 focus-visible:border-stone-200 focus-visible:ring-0";

type RequestFormValues = {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  requestMessage: string;
};

const INITIAL_FORM: RequestFormValues = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  donationDate: "",
  donationTime: "",
  bloodGroup: "",
  requestMessage: "",
};

const STEPS = [
  {
    title: "Submit the request",
    description: "Your request is saved with Pending status.",
  },
  {
    title: "Volunteers coordinate",
    description:
      "The request desk reviews details and updates the donation status.",
  },
  {
    title: "Follow progress",
    description:
      "Track Pending, In Progress, Done, or Canceled in My Donation Requests.",
  },
] as const;

export function CreateDonationRequestForm() {
  const user = useDashboardUser();
  const [values, setValues] = useState<RequestFormValues>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [blockedFromServer, setBlockedFromServer] = useState(false);

  const isBlocked = user.status === "blocked" || blockedFromServer;
  const isDisabled = isBlocked || isSubmitting;
  const upazilaOptions = getUpazilasForDistrict(
    values.recipientDistrict,
    values.recipientUpazila,
  );

  function updateField<K extends keyof RequestFormValues>(
    key: K,
    value: RequestFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    if (error) setError(null);
    if (success) setSuccess(null);
  }

  function handleDistrictChange(nextDistrict: string) {
    const nextUpazilas = getUpazilasForDistrict(nextDistrict);
    setValues((current) => ({
      ...current,
      recipientDistrict: nextDistrict,
      recipientUpazila: nextUpazilas.includes(current.recipientUpazila)
        ? current.recipientUpazila
        : (nextUpazilas[0] ?? ""),
    }));
    if (error) setError(null);
    if (success) setSuccess(null);
  }

  function clearForm() {
    if (isSubmitting) return;
    setValues(INITIAL_FORM);
    setError(null);
    setSuccess(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBlocked || isSubmitting) return;

    setError(null);
    setSuccess(null);

    const parsed = parseDonationRequestFields({ ...values });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setIsSubmitting(true);

    try {
      const configuredApiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
      const trimmedApiUrl = configuredApiUrl.replace(/\/+$/, "");
      const apiBaseUrl = trimmedApiUrl.endsWith("/api/v1")
        ? trimmedApiUrl
        : `${trimmedApiUrl}/api/v1`;

      const response = await fetch(`${apiBaseUrl}/donation-requests`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as {
        data?: DonationRequest;
        message?: string;
      } | null;

      if (
        response.status === 403 &&
        (body?.message ?? "").toLowerCase().includes("blocked")
      ) {
        setBlockedFromServer(true);
        return;
      }

      if (!response.ok || !body?.data) {
        setError(
          body?.message ||
            "We couldn't create your donation request. Please try again.",
        );
        return;
      }

      setValues(INITIAL_FORM);
      setSuccess(
        `The request for ${body.data.recipientName} was created with status Pending.`,
      );
    } catch {
      setError(
        "We couldn't create your donation request. Please check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] lg:col-span-8">
        <div className="border-b border-stone-200/80 px-5 py-5 sm:px-6 sm:py-6">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
            Donation requests
          </p>
          <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
            Create a donation request
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-stone-600">
            Share the patient, hospital, and timing details. Every new request
            starts as Pending so the request desk can coordinate it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-7 px-5 py-6 sm:px-6"
        >
          {isBlocked ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <ShieldAlert
                className="mt-0.5 size-5 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Blocked accounts cannot create donation requests
                </p>
                <p className="mt-1 leading-relaxed text-red-700">
                  Your account is currently blocked, so request creation is
                  disabled. Contact a BloodBridge admin if you think this is a
                  mistake.
                </p>
              </div>
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          ) : null}

          {success ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="flex items-start gap-2 font-medium">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{success}</span>
              </p>
              <Link
                href={
                  user.role === "donor"
                    ? "/dashboard/my-donation-requests"
                    : "/dashboard/all-blood-donation-request"
                }
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald-900 underline-offset-4 hover:underline"
              >
                {user.role === "donor"
                  ? "View my donation requests"
                  : "View all donation requests"}
              </Link>
            </div>
          ) : null}

          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#EBECE4] text-stone-600">
                <UserRound className="size-3.5" aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold text-stone-950">
                Requester details
              </h3>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              These come from your BloodBridge profile and stay read-only.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-requester-name"
                  className="text-stone-700"
                >
                  Requester name
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                    <Lock className="size-3" aria-hidden="true" />
                    Read-only
                  </span>
                </Label>
                <Input
                  id="request-requester-name"
                  name="requesterName"
                  type="text"
                  readOnly
                  aria-readonly="true"
                  tabIndex={-1}
                  value={user.name}
                  className={readOnlyClassName}
                />
              </div>

              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-requester-email"
                  className="text-stone-700"
                >
                  Requester email
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                    <Lock className="size-3" aria-hidden="true" />
                    Read-only
                  </span>
                </Label>
                <Input
                  id="request-requester-email"
                  name="requesterEmail"
                  type="email"
                  readOnly
                  aria-readonly="true"
                  tabIndex={-1}
                  value={user.email}
                  className={readOnlyClassName}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-stone-200/80 pt-6">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#EBECE4] text-stone-600">
                <Building2 className="size-3.5" aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold text-stone-950">
                Recipient & hospital
              </h3>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5 sm:col-span-2">
                <Label
                  htmlFor="request-recipient-name"
                  className="text-stone-700"
                >
                  <UserRound
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Recipient name
                </Label>
                <Input
                  id="request-recipient-name"
                  name="recipientName"
                  type="text"
                  required
                  disabled={isDisabled}
                  value={values.recipientName}
                  onChange={(event) =>
                    updateField("recipientName", event.target.value)
                  }
                  placeholder="Full name of the person who needs blood"
                  className={inputClassName}
                />
              </div>

              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-recipient-district"
                  className="text-stone-700"
                >
                  <MapPin
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Recipient district
                </Label>
                <select
                  id="request-recipient-district"
                  name="recipientDistrict"
                  required
                  disabled={isDisabled}
                  value={values.recipientDistrict}
                  onChange={(event) =>
                    handleDistrictChange(event.target.value)
                  }
                  className={selectClassName}
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-recipient-upazila"
                  className="text-stone-700"
                >
                  <MapPin
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Recipient upazila
                </Label>
                <select
                  id="request-recipient-upazila"
                  name="recipientUpazila"
                  required
                  disabled={isDisabled || !values.recipientDistrict}
                  value={values.recipientUpazila}
                  onChange={(event) =>
                    updateField("recipientUpazila", event.target.value)
                  }
                  className={selectClassName}
                >
                  <option value="">Select upazila</option>
                  {upazilaOptions.map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5 sm:col-span-2">
                <Label
                  htmlFor="request-hospital-name"
                  className="text-stone-700"
                >
                  <Building2
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Hospital name
                </Label>
                <Input
                  id="request-hospital-name"
                  name="hospitalName"
                  type="text"
                  required
                  disabled={isDisabled}
                  value={values.hospitalName}
                  onChange={(event) =>
                    updateField("hospitalName", event.target.value)
                  }
                  placeholder="Hospital or clinic name"
                  className={inputClassName}
                />
              </div>

              <div className="grid gap-1.5 sm:col-span-2">
                <Label
                  htmlFor="request-full-address"
                  className="text-stone-700"
                >
                  <MapPin
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Full address
                </Label>
                <Input
                  id="request-full-address"
                  name="fullAddress"
                  type="text"
                  required
                  disabled={isDisabled}
                  maxLength={300}
                  value={values.fullAddress}
                  onChange={(event) =>
                    updateField("fullAddress", event.target.value)
                  }
                  placeholder="Ward, road, area, and any landmark for the hospital"
                  className={inputClassName}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-stone-200/80 pt-6">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#EBECE4] text-stone-600">
                <Droplet className="size-3.5 text-red-600" aria-hidden="true" />
              </span>
              <h3 className="text-sm font-semibold text-stone-950">
                Donation details
              </h3>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-blood-group"
                  className="text-stone-700"
                >
                  <Droplet
                    className="size-3.5 text-red-500"
                    aria-hidden="true"
                  />
                  Blood group
                </Label>
                <select
                  id="request-blood-group"
                  name="bloodGroup"
                  required
                  disabled={isDisabled}
                  value={values.bloodGroup}
                  onChange={(event) =>
                    updateField(
                      "bloodGroup",
                      event.target.value as BloodGroup | "",
                    )
                  }
                  className={selectClassName}
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-donation-date"
                  className="text-stone-700"
                >
                  <CalendarDays
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Donation date
                </Label>
                <Input
                  id="request-donation-date"
                  name="donationDate"
                  type="date"
                  required
                  disabled={isDisabled}
                  value={values.donationDate}
                  onChange={(event) =>
                    updateField("donationDate", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>

              <div className="grid gap-1.5">
                <Label
                  htmlFor="request-donation-time"
                  className="text-stone-700"
                >
                  <Clock3
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Donation time
                </Label>
                <Input
                  id="request-donation-time"
                  name="donationTime"
                  type="time"
                  required
                  disabled={isDisabled}
                  value={values.donationTime}
                  onChange={(event) =>
                    updateField("donationTime", event.target.value)
                  }
                  className={inputClassName}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Clock3 className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-amber-800 uppercase">
                    Donation status
                  </p>
                  <p className="text-sm text-amber-900">
                    Every new request starts as{" "}
                    <span className="font-semibold">Pending</span>.
                  </p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-semibold text-amber-800">
                <Clock3 className="size-3.5" aria-hidden="true" />
                Pending
              </span>
            </div>
          </div>

          <div className="border-t border-stone-200/80 pt-6">
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="request-message" className="text-stone-700">
                  <MessageSquareText
                    className="size-3.5 text-stone-400"
                    aria-hidden="true"
                  />
                  Request message
                </Label>
                <span className="text-[11px] font-medium text-stone-500 tabular-nums">
                  {values.requestMessage.length}/500
                </span>
              </div>
              <Textarea
                id="request-message"
                name="requestMessage"
                required
                disabled={isDisabled}
                rows={4}
                maxLength={500}
                value={values.requestMessage}
                onChange={(event) =>
                  updateField("requestMessage", event.target.value)
                }
                placeholder="Share why blood is needed, how many units, and the best time to contact."
                className="min-h-28 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-[#F3F2EC] disabled:text-stone-600"
              />
              <p className="text-[11px] leading-relaxed text-stone-500">
                Keep it clear and factual. This message helps volunteers and
                donors understand the need.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-stone-200/80 pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={clearForm}
              disabled={isDisabled}
              className="h-11 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear form
            </Button>
            <Button
              type="submit"
              disabled={isDisabled}
              className="h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-[0_10px_20px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Creating request...
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Create request
                </>
              )}
            </Button>
          </div>
        </form>
      </section>

      <aside className="space-y-4 lg:col-span-4">
        <div className="lg:sticky lg:top-8 lg:space-y-4">
          <section className="relative overflow-hidden rounded-3xl border border-stone-400/30 bg-[#E2E1D8] p-6">
            <div
              aria-hidden="true"
              className="absolute -top-12 -right-10 size-32 rounded-full border-[16px] border-white/30"
            />
            <p className="relative text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
              How it works
            </p>
            <h2 className="relative mt-2 text-lg font-semibold tracking-tight text-stone-950">
              From request to donation
            </h2>
            <ol className="relative mt-5 space-y-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-stone-950">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)]">
            <p className="flex items-center gap-2 text-sm font-semibold text-stone-950">
              <FilePlus2 className="size-4 text-red-600" aria-hidden="true" />
              Tips for a clear request
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Include the exact hospital and address, the needed blood group,
              and a short message so volunteers and donors can respond
              quickly.
            </p>
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#F7F7F2] px-3 py-2 text-xs text-stone-600">
              <Mail className="size-3.5 shrink-0 text-stone-400" aria-hidden="true" />
              We show your profile name and email with the request so the
              request desk can reach you.
            </p>
          </section>
        </div>
      </aside>
    </div>
  );
}
