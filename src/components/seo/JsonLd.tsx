import React from "react";
import { SITE_CONFIG } from "@/config/site";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildSoftwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_CONFIG.productName,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    description:
      "Browser-based video caption engine extracting 16 kHz audio locally and generating word-timed Telugu, Hindi, Tamil, and English captions with SRT and WebVTT export.",
    url: SITE_CONFIG.siteUrl,
    creator: {
      "@type": "Organization",
      name: SITE_CONFIG.companyName,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>
) {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${base}${item.path}`,
    })),
  };
}
