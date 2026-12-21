"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Droplet,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AuthSessionLoading } from "@/components/auth/auth-session-loading";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const DEFAULT_CALLBACK_URL = "/dashboard";

function getSafeCallbackUrl(): string {
  const raw = new URLSearchParams(window.location.search).get("callbackUrl");
  if (!raw) return DEFAULT_CALLBACK_URL;

  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return DEFAULT_CALLBACK_URL;
  }

  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.origin !== window.location.origin) return DEFAULT_CALLBACK_URL;

    const pathname = parsed.pathname;
    if (
      pathname === "/login" ||
      pathname.startsWith("/login/") ||
      pathname === "/register" ||
      pathname.startsWith("/register/") ||
      pathname === "/account-blocked"
    ) {
      return DEFAULT_CALLBACK_URL;
    }

    return `${pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return DEFAULT_CALLBACK_URL;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user);
  const isHandlingAuthRef = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (isPending || !isAuthenticated || isHandlingAuthRef.current) return;
    router.replace("/dashboard");
  }, [isAuthenticated, isPending, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    setIsSigningIn(true);
    isHandlingAuthRef.current = true;

    try {
      const safeCallbackUrl = getSafeCallbackUrl();
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: safeCallbackUrl,
      });

      if (error) {
        isHandlingAuthRef.current = false;
        setIsSigningIn(false);
        setErrorMsg(
          error.message || "Invalid email or password. Please try again.",
        );
        return;
      }

      router.push(safeCallbackUrl);
      router.refresh();
    } catch {
      isHandlingAuthRef.current = false;
      setIsSigningIn(false);
      setErrorMsg("Something went wrong while signing in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isPending) {
    return <AuthSessionLoading />;
  }

  if (isAuthenticated) {
    return (
      <AuthSessionLoading
        message={
          isSigningIn
            ? "Signing you in..."
            : "Redirecting to your dashboard..."
        }
      />
    );
  }

  return (
    <div className="bg-page-pro flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm lg:grid-cols-12">
        {/* Left Brand Panel */}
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
              <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Welcome back to your life-saving network.
              </h1>
              <p className="text-sm leading-relaxed text-stone-600">
                Sign in to manage your donor availability, respond to urgent
                blood requests, and keep your profile up to date.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-xl border border-stone-300/80 bg-white/85 p-4 text-xs text-stone-700">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p className="leading-relaxed">
                Your session and donor details are protected so families can
                coordinate safely during emergencies.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          <div className="mx-auto max-w-md">
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
                Account Sign In
              </p>
              <h2 className="mt-1 text-2xl font-bold text-stone-900">
                Sign in to BloodBridge
              </h2>
              <p className="mt-1.5 text-sm text-stone-600">
                New here?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-red-600 hover:text-red-700"
                >
                  Create a donor or user account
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

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-stone-800"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-4 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-stone-800"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-stone-300 bg-[#EBECE4]/40 py-2.5 pr-11 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-red-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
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

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
                {!isSubmitting && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}