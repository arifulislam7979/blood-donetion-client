import type { Metadata } from "next";

export const SITE_NAME = "BloodBridge";

export const SITE_DESCRIPTION =
  "BloodBridge connects patients in need with willing blood donors across Bangladesh. Search active donors by blood group, district, and upazila, create or claim donation requests, and support the community fund.";

export const SITE_DEFAULT_TITLE =
  "BloodBridge | Find Blood Donors & Donation Requests in Bangladesh";

export function getSiteUrl(): URL {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (configured) {
    try {
      return new URL(
        /^https?:\/\//i.test(configured) ? configured : `https://${configured}`,
      );
    } catch {
      // Fall through to the Vercel/localhost defaults below.
    }
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();

  if (vercelHost) {
    try {
      return new URL(
        /^https?:\/\//i.test(vercelHost) ? vercelHost : `https://${vercelHost}`,
      );
    } catch {
      // Fall through to localhost.
    }
  }

  return new URL("http://localhost:3000");
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
};

/**
 * Builds consistent per-route metadata while the root layout's title template
 * appends "· BloodBridge" to the page title.
 */
export function createPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = `${title} · ${SITE_NAME}`;

  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      ...(path ? { url: path } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
