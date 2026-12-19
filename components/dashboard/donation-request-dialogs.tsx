"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  Building2,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Mail,
  MapPin,
  MessageSquareText,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiUrl } from "@/lib/api";
import {
  DISTRICTS,
  getUpazilasForDistrict,
} from "@/constants/locations";
import {
  BLOOD_GROUPS,
  formatDonationDate,
  formatDonationTime,
  parseDonationRequestFields,
  type BloodGroup,
  type DonationRequest,
  type DonationRequestEditableFields,
} from "@/lib/donation-requests";
import {
  fieldClassName,
  selectClassName,
  StatusBadge,
} from "./donation-request-ui";

function displayText(value: string | null | undefined): string {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length > 0 ? text : "—";
}

function DetailRow({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: typeof UserRound;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border border-stone-200/90 bg-[#F7F7F2] p-3.5 ${className ?? ""}`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E2E1D8] text-stone-700">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold tracking-[0.12em] text-stone-500 uppercase">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-medium break-words text-stone-900">
          {children}
        </dd>
      </div>
    </div>
  );
}

type DonationRequestViewDialogProps = {
  request: DonationRequest;
  showRequester: boolean;
  onClose: () => void;
};

export function DonationRequestViewDialog({
  request,
  showRequester,
  onClose,
}: DonationRequestViewDialogProps) {
  const viewingIsInProgress = request.status === "inprogress";

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto rounded-3xl border-stone-200 p-6 sm:max-w-xl">
        <DialogHeader>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
            Donation request
          </p>
          <DialogTitle className="text-xl font-bold tracking-tight text-stone-950">
            {request.recipientName}
          </DialogTitle>
          <DialogDescription className="text-stone-600">
            Request details for {request.recipientUpazila},{" "}
            {request.recipientDistrict}.
          </DialogDescription>
        </DialogHeader>

        <dl className="mt-2 grid gap-3 sm:grid-cols-2">
          <DetailRow icon={UserRound} label="Recipient Name">
            {request.recipientName}
          </DetailRow>
          <DetailRow icon={Stethoscope} label="Blood Group">
            {request.bloodGroup}
          </DetailRow>
          <DetailRow icon={MapPin} label="Recipient Location">
            {request.recipientUpazila}, {request.recipientDistrict}
          </DetailRow>
          <DetailRow icon={Building2} label="Hospital">
            {displayText(request.hospitalName)}
          </DetailRow>
          <DetailRow
            icon={MapPin}
            label="Full Address"
            className="sm:col-span-2"
          >
            {displayText(request.fullAddress)}
          </DetailRow>
          <DetailRow icon={Clock3} label="Donation Date & Time">
            {formatDonationDate(request.donationDate)} at{" "}
            {formatDonationTime(request.donationTime)}
          </DetailRow>
          <DetailRow icon={CheckCircle2} label="Donation Status">
            <StatusBadge status={request.status} />
          </DetailRow>
          <DetailRow icon={Mail} label="Donor Info">
            {viewingIsInProgress ? (
              request.donorName || request.donorEmail ? (
                <span className="block">
                  <span className="block">
                    {request.donorName ?? "Assigned donor"}
                  </span>
                  {request.donorEmail ? (
                    <a
                      href={`mailto:${request.donorEmail}`}
                      className="mt-0.5 block text-xs text-red-700 hover:underline"
                    >
                      {request.donorEmail}
                    </a>
                  ) : null}
                </span>
              ) : (
                <span className="text-stone-500">Awaiting donor details</span>
              )
            ) : (
              <span className="text-stone-500">—</span>
            )}
          </DetailRow>
          {showRequester ? (
            <>
              <DetailRow icon={UserRound} label="Requester Name">
                {displayText(request.requesterName)}
              </DetailRow>
              <DetailRow icon={Mail} label="Requester Email">
                {request.requesterEmail ? (
                  <a
                    href={`mailto:${request.requesterEmail}`}
                    className="text-red-700 break-all hover:underline"
                  >
                    {request.requesterEmail}
                  </a>
                ) : (
                  <span className="text-stone-500">—</span>
                )}
              </DetailRow>
            </>
          ) : null}
          <DetailRow
            icon={MessageSquareText}
            label="Request Message"
            className="sm:col-span-2"
          >
            <span className="whitespace-pre-wrap">
              {displayText(request.requestMessage)}
            </span>
          </DetailRow>
        </dl>

        <DialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-3xl px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type DonationRequestDonateDialogProps = {
  request: Pick<DonationRequest, "id" | "recipientName">;
  donorName: string;
  donorEmail: string;
  onClose: () => void;
  onDonated: (request: DonationRequest) => void;
};

export function DonationRequestDonateDialog({
  request,
  donorName,
  donorEmail,
  onClose,
  onDonated,
}: DonationRequestDonateDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(
        apiUrl(`/donation-requests/${request.id}/status`),
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "inprogress" }),
        },
      );
      const body = (await response.json().catch(() => null)) as {
        data?: DonationRequest;
        message?: string;
      } | null;

      if (!response.ok || !body?.data) {
        setError(
          body?.message ||
            "We couldn't confirm your donation. Please try again.",
        );
        setIsSubmitting(false);
        return;
      }

      onDonated(body.data);
      onClose();
    } catch {
      setError("We couldn't confirm your donation. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto rounded-3xl border-stone-200 p-6 sm:max-w-lg">
        <form onSubmit={handleConfirm} noValidate className="grid gap-5">
          <DialogHeader>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
              Donate now
            </p>
            <DialogTitle className="text-xl font-bold tracking-tight text-stone-950">
              Confirm your donation
            </DialogTitle>
            <DialogDescription className="text-stone-600">
              You are about to donate to the request for{" "}
              {request.recipientName}. Your name and email will be shared with
              the requester.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="donate-donor-name" className="text-stone-700">
                Donor name
              </Label>
              <Input
                id="donate-donor-name"
                name="donorName"
                type="text"
                value={donorName}
                readOnly
                aria-readonly="true"
                className={`${fieldClassName} cursor-not-allowed bg-[#F7F7F2] text-stone-600`}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="donate-donor-email" className="text-stone-700">
                Donor email
              </Label>
              <Input
                id="donate-donor-email"
                name="donorEmail"
                type="email"
                value={donorEmail}
                readOnly
                aria-readonly="true"
                className={`${fieldClassName} cursor-not-allowed bg-[#F7F7F2] text-stone-600`}
              />
            </div>
          </div>

          <DialogFooter className="-mx-6 -mb-6 mt-1 rounded-b-3xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Confirming...
                </>
              ) : (
                "Confirm donation"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type DonationRequestEditDialogProps = {
  request: DonationRequest;
  onClose: () => void;
  onUpdated: (request: DonationRequest) => void;
};

export function DonationRequestEditDialog({
  request,
  onClose,
  onUpdated,
}: DonationRequestEditDialogProps) {
  const [form, setForm] = useState<DonationRequestEditableFields>(() => ({
    recipientName: request.recipientName,
    recipientDistrict: request.recipientDistrict,
    recipientUpazila: request.recipientUpazila,
    hospitalName: request.hospitalName,
    fullAddress: request.fullAddress,
    donationDate: request.donationDate,
    donationTime: request.donationTime,
    bloodGroup: request.bloodGroup,
    requestMessage: request.requestMessage,
  }));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const districtOptions = Array.from(
    new Set([form.recipientDistrict, ...DISTRICTS].filter(Boolean)),
  );
  const upazilaOptions = getUpazilasForDistrict(
    form.recipientDistrict,
    form.recipientUpazila,
  );

  function handleClose() {
    if (isSaving) return;
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const parsed = parseDonationRequestFields({ ...form });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      const response = await fetch(apiUrl(`/donation-requests/${request.id}`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json().catch(() => null)) as {
        data?: DonationRequest;
        message?: string;
      } | null;

      if (!response.ok || !body?.data) {
        setError(body?.message || "We couldn't save your changes.");
        setIsSaving(false);
        return;
      }

      onUpdated(body.data);
      onClose();
    } catch {
      setError("We couldn't save your changes. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto rounded-3xl border-stone-200 p-6 sm:max-w-xl">
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-red-700 uppercase">
              Edit request
            </p>
            <DialogTitle className="text-xl font-bold tracking-tight text-stone-950">
              Update donation request
            </DialogTitle>
            <DialogDescription className="text-stone-600">
              Change the recipient, hospital, or donation details, then save
              your changes.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="edit-recipient-name" className="text-stone-700">
                Recipient name
              </Label>
              <Input
                id="edit-recipient-name"
                name="recipientName"
                type="text"
                required
                value={form.recipientName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    recipientName: event.target.value,
                  }))
                }
                className={fieldClassName}
              />
            </div>

            <div className="grid gap-1.5">
              <Label
                htmlFor="edit-recipient-district"
                className="text-stone-700"
              >
                Recipient district
              </Label>
              <select
                id="edit-recipient-district"
                name="recipientDistrict"
                required
                value={form.recipientDistrict}
                onChange={(event) => {
                  const nextDistrict = event.target.value;
                  const nextUpazilas = getUpazilasForDistrict(nextDistrict);
                  setForm((current) => ({
                    ...current,
                    recipientDistrict: nextDistrict,
                    recipientUpazila: nextUpazilas.includes(
                      current.recipientUpazila,
                    )
                      ? current.recipientUpazila
                      : (nextUpazilas[0] ?? ""),
                  }));
                }}
                className={selectClassName}
              >
                {districtOptions.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label
                htmlFor="edit-recipient-upazila"
                className="text-stone-700"
              >
                Recipient upazila
              </Label>
              <select
                id="edit-recipient-upazila"
                name="recipientUpazila"
                required
                value={form.recipientUpazila}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    recipientUpazila: event.target.value,
                  }))
                }
                className={selectClassName}
              >
                {upazilaOptions.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="edit-hospital-name" className="text-stone-700">
                Hospital name
              </Label>
              <Input
                id="edit-hospital-name"
                name="hospitalName"
                type="text"
                required
                value={form.hospitalName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    hospitalName: event.target.value,
                  }))
                }
                className={fieldClassName}
              />
            </div>

            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="edit-full-address" className="text-stone-700">
                Full address
              </Label>
              <Input
                id="edit-full-address"
                name="fullAddress"
                type="text"
                required
                value={form.fullAddress}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    fullAddress: event.target.value,
                  }))
                }
                className={fieldClassName}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-donation-date" className="text-stone-700">
                Donation date
              </Label>
              <Input
                id="edit-donation-date"
                name="donationDate"
                type="date"
                required
                value={form.donationDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    donationDate: event.target.value,
                  }))
                }
                className={fieldClassName}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="edit-donation-time" className="text-stone-700">
                Donation time
              </Label>
              <Input
                id="edit-donation-time"
                name="donationTime"
                type="time"
                required
                value={form.donationTime}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    donationTime: event.target.value,
                  }))
                }
                className={fieldClassName}
              />
            </div>

            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="edit-blood-group" className="text-stone-700">
                Blood group
              </Label>
              <select
                id="edit-blood-group"
                name="bloodGroup"
                required
                value={form.bloodGroup}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    bloodGroup: event.target.value as BloodGroup,
                  }))
                }
                className={selectClassName}
              >
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="edit-request-message" className="text-stone-700">
                Request message
              </Label>
              <Textarea
                id="edit-request-message"
                name="requestMessage"
                required
                rows={4}
                maxLength={500}
                value={form.requestMessage}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    requestMessage: event.target.value,
                  }))
                }
                className="min-h-24 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15"
              />
            </div>
          </div>

          <DialogFooter className="-mx-6 -mb-6 mt-1 rounded-b-3xl px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSaving}
              className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
            >
              {isSaving ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type DonationRequestDeleteDialogProps = {
  request: DonationRequest;
  onClose: () => void;
  onDeleted: (id: string) => void;
};

export function DonationRequestDeleteDialog({
  request,
  onClose,
  onDeleted,
}: DonationRequestDeleteDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function handleClose() {
    if (isDeleting) return;
    onClose();
  }

  async function handleConfirmDelete() {
    if (isDeleting) return;

    setError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(apiUrl(`/donation-requests/${request.id}`), {
        method: "DELETE",
        credentials: "include",
      });
      const body = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setError(body?.message || "We couldn't delete this request.");
        setIsDeleting(false);
        return;
      }

      onDeleted(request.id);
      onClose();
    } catch {
      setError("We couldn't delete this request. Please try again.");
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <AlertDialogContent className="rounded-3xl border-stone-200 p-6">
        <AlertDialogHeader>
          <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <AlertDialogTitle className="text-lg font-bold tracking-tight text-stone-950">
            Delete donation request?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed text-stone-600">
            This will permanently remove the request for{" "}
            {request.recipientName}. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        ) : null}

        <AlertDialogFooter className="-mx-6 -mb-6 mt-1 rounded-b-3xl px-6 py-4">
          <AlertDialogCancel
            disabled={isDeleting}
            onClick={handleClose}
            className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
          >
            Keep request
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
          >
            {isDeleting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="size-4" aria-hidden="true" />
                Delete request
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
