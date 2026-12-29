import type { Metadata } from "next";

export const SITE_CONFIG = {
  productName: "Kaptions",
  domain: "Kaptions.in",
  companyName: "Kaptions",
  tagline: "Free browser video caption generator for 22 Indian languages and English.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kaptions.in",
  lastUpdated: "29 December 2026",
  supportEmail: "support@kaptions.in",
  securityContact: "security@kaptions.in",
} as const;

export const BRAND_ENTITY_SUMMARY =
  "Kaptions (kaptions.in) is a free, browser-only video caption generator supporting 22 Indian languages and English in Roman, Mixed, and Native scripts with 120 caption styles, inline word editing, and watermark-free MP4, SRT, and WebVTT exports.";

export const SOCIAL_AND_META = {
  defaultTitle: `${SITE_CONFIG.productName}: Free Browser Video Caption Generator (${SITE_CONFIG.domain})`,
  defaultDescription: BRAND_ENTITY_SUMMARY,
} as const;

export function buildPageMetadata({
  title,
  description,
  path,
  noindex = false,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  type?: "website" | "article";
}): Metadata {
  return {
    title,
    description,
    alternates: noindex ? undefined : { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_CONFIG.productName,
      type,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
