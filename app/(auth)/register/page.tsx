"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Droplet,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Upload,
  User,
} from "lucide-react";
import { AuthSessionLoading } from "@/components/auth/auth-session-loading";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { uploadToImageBB } from "@/lib/uploadImageBB";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

const UPAZILAS_BY_DISTRICT: Record<string, string[]> = {
  Kurigram: ["Kurigram Sadar", "Ulipur", "Nageshwari", "Bhuruangamari", "Rajarhat"],
  Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
  Rangpur: ["Rangpur Sadar", "Mithapukur", "Pirgachha", "Badarganj", "Kaunia"],
};

const DISTRICTS = Object.keys(UPAZILAS_BY_DISTRICT);

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user);
  const isHandlingAuthRef = useRef(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bloodGroup, setBloodGroup] = useState<(typeof BLOOD_GROUPS)[number]>("O+");
  const [district, setDistrict] = useState(DISTRICTS[0] ?? "");
  const [upazila, setUpazila] = useState(
    UPAZILAS_BY_DISTRICT[DISTRICTS[0] ?? ""]?.[0] ?? ""
  );
  const [password, setPassword] = useState("");
  const [confirm_password, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleDistrictChange(nextDistrict: string) {
    setDistrict(nextDistrict);
    const firstUpazila = UPAZILAS_BY_DISTRICT[nextDistrict]?.[0] ?? "";
    setUpazila(firstUpazila);
  }

  useEffect(() => {
    if (isPending || !isAuthenticated || isHandlingAuthRef.current) return;
    router.replace("/dashboard");
  }, [isAuthenticated, isPending, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirm_password) {
      setErrorMsg("Password and confirm password do not match.");
      return;
    }

    setIsSubmitting(true);
    isHandlingAuthRef.current = true;

    try {
      let avatarUrl = "";
      if (avatarFile) {
        avatarUrl = await uploadToImageBB(avatarFile);
      }

      const payload: Record<string, unknown> = {
        name: name.trim(),
        email: email.trim(),
        password,
        image: avatarUrl,
        avatar: avatarUrl,
        bloodGroup,
        district,
        upazila,
        callbackURL: "/dashboard",
      };

      const { error } = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (error) {
        isHandlingAuthRef.current = false;
        setErrorMsg(
          error.message || "Registration failed. Please try again."
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      isHandlingAuthRef.current = false;
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong during registration."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const availableUpazilas = UPAZILAS_BY_DISTRICT[district] ?? [];

  if (isPending) {
    return <AuthSessionLoading />;
  }

  if (isAuthenticated) {
    return (
      <AuthSessionLoading
        message={
          isHandlingAuthRef.current
            ? "Finishing your registration..."
            : "Redirecting to your dashboard..."
        }
      />
    );
  }

  return (
    <div className="bg-page-pro flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-[#E2E1D8] p-8 sm:p-10 lg:col-span-5">
          <div className="space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                <Droplet className="h-5 w-5 fill-current" />
              </span>
              <span className="text-xl font-bold tracking-tight text-stone-900">
                Blood<span className="text-red-600">Bridge</span>
              </span>
            </Link>

            <div className="space-y-3 pt-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-red-700">
                <HeartHandshake className="h-3.5 w-3.5 text-red-600" />
                <span>Donor Registration</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Register as a blood donor and save lives.
              </h1>
              <p className="text-sm leading-relaxed text-stone-600">
                Share your blood group, district, and upazila so patients in
                need can find matching donors quickly.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-stone-300/80 bg-white/85 p-4 text-xs text-stone-700">
            New accounts start with the <strong>donor</strong> role and{" "}
            <strong>active</strong> status.
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="mx-auto max-w-lg">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
                Create Account
              </p>
              <h2 className="mt-1 text-2xl font-bold text-stone-900">
                Join BloodBridge
              </h2>
              <p className="mt-1.5 text-sm text-stone-600">
                Already registered?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-red-600 hover:text-red-700"
                >
                  Login here
                </Link>
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="block text-sm font-medium text-stone-800">
                    Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="reg-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-3.5 pl-10 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="block text-sm font-medium text-stone-800">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-3.5 pl-10 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="reg-blood" className="block text-sm font-medium text-stone-800">
                    Blood Group
                  </label>
                  <select
                    id="reg-blood"
                    name="bloodGroup"
                    value={bloodGroup}
                    onChange={(e) =>
                      setBloodGroup(e.target.value as (typeof BLOOD_GROUPS)[number])
                    }
                    className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 px-3 py-2.5 text-sm font-medium text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-district" className="block text-sm font-medium text-stone-800">
                    District
                  </label>
                  <select
                    id="reg-district"
                    name="district"
                    value={district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 px-3 py-2.5 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-upazila" className="block text-sm font-medium text-stone-800">
                    Upazila
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <select
                      id="reg-upazila"
                      name="upazila"
                      value={upazila}
                      onChange={(e) => setUpazila(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-3 pl-9 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                    >
                      {availableUpazilas.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-avatar" className="block text-sm font-medium text-stone-800">
                  Avatar (ImageBB)
                </label>
                <label
                  htmlFor="reg-avatar"
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-stone-300 bg-[#EBECE4]/40 px-4 py-2.5 text-sm text-stone-700 hover:border-red-500"
                >
                  <span className="truncate">
                    {avatarFile ? avatarFile.name : "Choose profile photo"}
                  </span>
                  <Upload className="h-4 w-4 shrink-0 text-red-600" />
                  <input
                    id="reg-avatar"
                    name="avatar"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="reg-password" className="block text-sm font-medium text-stone-800">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      autoComplete="new-password"
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-11 pl-10 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-stone-500 transition hover:text-stone-800 focus:outline-none"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-stone-800">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="reg-confirm-password"
                      name="confirm_password"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirm_password}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-11 pl-10 text-sm text-stone-900 focus:border-red-600 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-stone-500 transition hover:text-stone-800 focus:outline-none"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="mt-2 w-full bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
              >
                {isSubmitting ? "Registering..." : "Register"}
                {!isSubmitting && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}