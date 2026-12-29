import React from "react";
import { BRAND_ENTITY_SUMMARY, SITE_CONFIG } from "@/config/site";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildOrganizationAndWebSiteJsonLd() {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: SITE_CONFIG.productName,
        alternateName: [SITE_CONFIG.domain, base],
        url: base,
        logo: `${base}/icon.svg`,
        email: SITE_CONFIG.supportEmail,
        description: BRAND_ENTITY_SUMMARY,
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: SITE_CONFIG.productName,
        alternateName: SITE_CONFIG.domain,
        url: base,
        publisher: {
          "@id": `${base}/#organization`,
        },
        inLanguage: "en-IN",
      },
    ],
  };
}

export function buildSoftwareJsonLd() {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_CONFIG.productName,
    alternateName: SITE_CONFIG.domain,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    description: BRAND_ENTITY_SUMMARY,
    url: base,
    creator: {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: SITE_CONFIG.productName,
      url: base,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    featureList: [
      "23 speech-to-text languages (22 Indian languages and English)",
      "Roman, Mixed, and Native script output modes",
      "120 caption styles and 36 Google fonts",
      "Watermark-free MP4, SRT, WebVTT, and TXT exports",
      "100% browser-only local video handling and project drafts",
    ],
    isAccessibleForFree: true,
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
