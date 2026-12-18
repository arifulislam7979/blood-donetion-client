"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  CheckCircle2,
  Droplet,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Save,
  Upload,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DISTRICTS,
  getUpazilasForDistrict,
} from "@/constants/locations";
import { authClient } from "@/lib/auth-client";
import { BLOOD_GROUPS, isBloodGroup } from "@/lib/donation-requests";
import { getInitials, type DashboardUser } from "@/lib/dashboard-user";
import { uploadToImageBB } from "@/lib/uploadImageBB";
import { cn } from "@/lib/utils";
import { useDashboardUser } from "./dashboard-user-context";

const inputClassName =
  "h-11 rounded-xl border-stone-300 bg-white px-3.5 text-sm text-stone-900 transition disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-[#F3F2EC] disabled:text-stone-600 disabled:opacity-100";

const selectClassName =
  "h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-[#F3F2EC] disabled:text-stone-600";

type ProfileDraft = {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

function draftFromUser(user: DashboardUser): ProfileDraft {
  return {
    name: user.name,
    bloodGroup: user.bloodGroup ?? "",
    district: user.district ?? "",
    upazila: user.upazila ?? "",
  };
}

export function ProfileForm() {
  const user = useDashboardUser();
  const { refetch } = authClient.useSession();

  // A null draft means read-only mode; a populated draft means edit mode.
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.image);
  const [avatarInputKey, setAvatarInputKey] = useState(0);
  const objectUrlRef = useRef<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const isEditing = draft !== null;
  const values: ProfileDraft = draft ?? draftFromUser(user);

  const districtOptions = useMemo(
    () => Array.from(new Set([values.district, ...DISTRICTS].filter(Boolean))),
    [values.district],
  );
  const upazilaOptions = useMemo(
    () => getUpazilasForDistrict(values.district, values.upazila),
    [values.district, values.upazila],
  );

  function releaseObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  function startEditing() {
    releaseObjectUrl();
    setDraft(draftFromUser(user));
    setAvatarFile(null);
    setAvatarPreview(user.image);
    setAvatarInputKey((key) => key + 1);
    setError(null);
    setSuccess(null);
  }

  function cancelEditing() {
    if (isSaving) return;
    releaseObjectUrl();
    setDraft(null);
    setAvatarFile(null);
    setAvatarPreview(user.image);
    setAvatarInputKey((key) => key + 1);
    setError(null);
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setError(null);

    if (!file) {
      releaseObjectUrl();
      setAvatarFile(null);
      setAvatarPreview(user.image);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file for your avatar.");
      releaseObjectUrl();
      setAvatarFile(null);
      setAvatarPreview(user.image);
      setAvatarInputKey((key) => key + 1);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Avatar image must be 5 MB or smaller.");
      releaseObjectUrl();
      setAvatarFile(null);
      setAvatarPreview(user.image);
      setAvatarInputKey((key) => key + 1);
      return;
    }

    releaseObjectUrl();
    const previewUrl = URL.createObjectURL(file);
    objectUrlRef.current = previewUrl;
    setAvatarFile(file);
    setAvatarPreview(previewUrl);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || isSaving) return;

    const trimmedName = draft.name.trim();
    const trimmedDistrict = draft.district.trim();
    const trimmedUpazila = draft.upazila.trim();

    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }
    if (trimmedName.length > 100) {
      setError("Name must be 100 characters or fewer.");
      return;
    }
    if (!isBloodGroup(draft.bloodGroup)) {
      setError("Please choose a valid blood group.");
      return;
    }
    if (!trimmedDistrict) {
      setError("Please choose your district.");
      return;
    }
    if (!trimmedUpazila) {
      setError("Please choose your upazila.");
      return;
    }

    setError(null);
    setSuccess(null);
    setIsSaving(true);

    try {
      let imageUrl = user.image ?? "";

      if (avatarFile) {
        imageUrl = await uploadToImageBB(avatarFile);
      }

      const { error: updateError } = await authClient.updateUser({
        name: trimmedName,
        image: imageUrl,
        avatar: imageUrl,
        bloodGroup: draft.bloodGroup,
        district: trimmedDistrict,
        upazila: trimmedUpazila,
      });

      if (updateError) {
        setError(
          updateError.message || "We couldn't save your profile. Try again.",
        );
        return;
      }

      await refetch();
      releaseObjectUrl();
      setAvatarFile(null);
      setAvatarPreview(imageUrl || null);
      setAvatarInputKey((key) => key + 1);
      setDraft(null);
      setSuccess("Profile saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't save your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const displayName = values.name.trim() || user.name;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <section className="overflow-hidden rounded-3xl border border-stone-300/70 bg-white shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
        <div className="flex flex-col gap-4 border-b border-stone-200/80 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6 sm:py-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
              Account profile
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
              Your details
            </h2>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-stone-600">
              {isEditing
                ? "Update your details below, then save. Your email address stays read-only."
                : "Review your personal and donor details. Select Edit when you need to make changes."}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={cancelEditing}
                  disabled={isSaving}
                  className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-[0_10px_20px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700"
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
                    <>
                      <Save className="size-4" aria-hidden="true" />
                      Save
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={startEditing}
                className="h-10 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-[0_10px_20px_-14px_rgba(185,28,28,0.9)] hover:bg-red-700"
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-5 px-5 py-6 sm:px-6">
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
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            >
              <CheckCircle2 className="size-4" aria-hidden="true" />
              {success}
            </div>
          ) : null}

          <div className="grid gap-3 rounded-2xl border border-stone-200/90 bg-[#F7F7F2] p-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar className="size-20 shrink-0 border-4 border-white shadow-sm">
                {avatarPreview ? (
                  <AvatarImage
                    src={avatarPreview}
                    alt={`${displayName} avatar`}
                    className="object-cover"
                  />
                ) : null}
                <AvatarFallback className="bg-stone-900 text-xl font-semibold text-white">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <Label
                  htmlFor="profile-avatar"
                  className="text-[11px] font-semibold tracking-[0.14em] text-stone-500 uppercase"
                >
                  Avatar
                </Label>
                <p className="mt-1 truncate text-sm font-semibold text-stone-900">
                  {displayName}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                  {avatarFile
                    ? avatarFile.name
                    : isEditing
                      ? "Choose a new photo or keep your current avatar."
                      : "Your profile photo is shown across BloodBridge."}
                </p>
              </div>
            </div>

            <div className="mt-3 shrink-0 sm:mt-0">
              <input
                key={avatarInputKey}
                id="profile-avatar"
                name="avatar"
                type="file"
                accept="image/*"
                disabled={!isEditing || isSaving}
                onChange={handleAvatarChange}
                className="peer sr-only"
              />
              <Label
                htmlFor="profile-avatar"
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 transition hover:bg-[#EBECE4] peer-focus-visible:ring-3 peer-focus-visible:ring-red-600/25",
                  (!isEditing || isSaving) &&
                    "pointer-events-none cursor-not-allowed opacity-50",
                )}
              >
                <Upload className="size-4" aria-hidden="true" />
                {avatarFile ? "Change photo" : "Choose photo"}
              </Label>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="profile-name" className="text-stone-700">
                <UserRound
                  className="size-3.5 text-stone-400"
                  aria-hidden="true"
                />
                Name
              </Label>
              <Input
                id="profile-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                disabled={!isEditing || isSaving}
                value={values.name}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? { ...current, name: event.target.value }
                      : current,
                  )
                }
                placeholder="Your full name"
                className={inputClassName}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="profile-email" className="text-stone-700">
                <Mail className="size-3.5 text-stone-400" aria-hidden="true" />
                Email
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                  <Lock className="size-3" aria-hidden="true" />
                  Read-only
                </span>
              </Label>
              <Input
                id="profile-email"
                name="email"
                type="email"
                autoComplete="email"
                readOnly
                aria-readonly="true"
                value={user.email}
                className="h-11 cursor-not-allowed rounded-xl border-stone-200 bg-[#F3F2EC] px-3.5 text-sm text-stone-500 opacity-100 focus-visible:border-stone-200 focus-visible:ring-0"
              />
              <p className="text-[11px] leading-relaxed text-stone-500">
                Your email address cannot be changed here.
              </p>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="profile-district" className="text-stone-700">
                <MapPin
                  className="size-3.5 text-stone-400"
                  aria-hidden="true"
                />
                District
              </Label>
              <select
                id="profile-district"
                name="district"
                required
                disabled={!isEditing || isSaving}
                value={values.district}
                onChange={(event) => {
                  const nextDistrict = event.target.value;
                  const nextUpazilas =
                    getUpazilasForDistrict(nextDistrict);
                  setDraft((current) =>
                    current
                      ? {
                          ...current,
                          district: nextDistrict,
                          upazila: nextUpazilas.includes(current.upazila)
                            ? current.upazila
                            : (nextUpazilas[0] ?? ""),
                        }
                      : current,
                  );
                }}
                className={selectClassName}
              >
                <option value="">Select district</option>
                {districtOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="profile-upazila" className="text-stone-700">
                <MapPin
                  className="size-3.5 text-stone-400"
                  aria-hidden="true"
                />
                Upazila
              </Label>
              <select
                id="profile-upazila"
                name="upazila"
                required
                disabled={!isEditing || isSaving || !values.district}
                value={values.upazila}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? { ...current, upazila: event.target.value }
                      : current,
                  )
                }
                className={selectClassName}
              >
                <option value="">Select upazila</option>
                {upazilaOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="profile-blood-group" className="text-stone-700">
                <Droplet
                  className="size-3.5 text-red-500"
                  aria-hidden="true"
                />
                Blood Group
              </Label>
              <select
                id="profile-blood-group"
                name="bloodGroup"
                required
                disabled={!isEditing || isSaving}
                value={values.bloodGroup}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? { ...current, bloodGroup: event.target.value }
                      : current,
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
          </div>
        </div>
      </section>
    </form>
  );
}
