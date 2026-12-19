import Link from "next/link";
import { Droplet, Mail, PhoneCall } from "lucide-react";

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search-donors", label: "Search Donors" },
  { href: "/funding", label: "Funding" },
  { href: "/dashboard", label: "Dashboard" },
];

const focusRingClassName =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950";

const footerLinkClassName = `text-sm text-stone-300 transition-colors hover:text-white ${focusRingClassName}`;

const socialLinkClassName = `inline-flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-stone-200 transition-colors hover:border-red-500/60 hover:bg-red-600 hover:text-white ${focusRingClassName}`;

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-red-600/60 bg-stone-950 text-stone-300">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand & mission */}
          <div>
            <Link
              href="/"
              className={`inline-flex items-center gap-2 font-bold tracking-tight text-white ${focusRingClassName}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white shadow-sm">
                <Droplet className="h-5 w-5 fill-current" aria-hidden="true" />
              </span>
              <span className="text-lg">
                Blood<span className="text-red-500">Bridge</span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-400">
              BloodBridge connects verified blood donors with patients and
              families in urgent need, making every drop count across every
              district.
            </p>

            <div className="mt-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-stone-500 uppercase">
                Follow us
              </p>
              <div className="mt-3 flex items-center gap-2.5">
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BloodBridge on X"
                  className={socialLinkClassName}
                >
                  <XIcon />
                </a>
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BloodBridge on Facebook"
                  className={socialLinkClassName}
                >
                  <FacebookIcon />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BloodBridge on GitHub"
                  className={socialLinkClassName}
                >
                  <GitHubIcon />
                </a>
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BloodBridge on LinkedIn"
                  className={socialLinkClassName}
                >
                  <LinkedInIcon />
                </a>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation">
            <h2 className="text-xs font-semibold tracking-[0.18em] text-red-400 uppercase">
              Explore
            </h2>
            <ul className="mt-4 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLinkClassName}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account & Info */}
          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-red-400 uppercase">
              Account &amp; Info
            </h2>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/register" className={footerLinkClassName}>
                  Join as a Donor
                </Link>
              </li>
              <li>
                <Link href="/login" className={footerLinkClassName}>
                  Login
                </Link>
              </li>
              <li>
                <Link href="/register" className={footerLinkClassName}>
                  Donor Eligibility
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@bloodbridge.org"
                  className={footerLinkClassName}
                >
                  Help &amp; Support
                </a>
              </li>
            </ul>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-stone-400">
              Most healthy adults aged 18–65 who weigh at least 50 kg can
              donate. Stay hydrated and well rested before donating.
            </p>
          </div>

          {/* Emergency contact */}
          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-red-400 uppercase">
              Emergency Contact
            </h2>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <PhoneCall className="size-4 text-red-400" aria-hidden="true" />
                <span>24/7 Blood Helpline</span>
              </div>
              <a
                href="tel:+8801700000000"
                className={`mt-3 block text-lg font-bold tracking-tight text-white transition-colors hover:text-red-400 ${focusRingClassName}`}
              >
                +880 1700-000000
              </a>
              <a
                href="mailto:support@bloodbridge.org"
                className={`mt-2 inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-white ${focusRingClassName}`}
              >
                <Mail className="size-4 shrink-0 text-red-400" aria-hidden="true" />
                support@bloodbridge.org
              </a>
              <p className="mt-3 text-xs leading-relaxed text-stone-400">
                For urgent blood needs, call the helpline or post an emergency
                request so nearby donors can respond quickly.
              </p>
              <Link
                href="/donation-requests"
                className={`mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-400 transition-colors hover:text-red-300 ${focusRingClassName}`}
              >
                View urgent requests
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-stone-400 sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>© 2026 BloodBridge. All rights reserved.</p>
          <p>Every drop connects a life.</p>
        </div>
      </div>
    </footer>
  );
}
