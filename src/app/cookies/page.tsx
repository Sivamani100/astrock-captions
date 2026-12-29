import type { Metadata } from "next";
import { CookiePreferences } from "@/components/legal/CookiePreferences";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Browser Storage Policy | ${SITE_CONFIG.productName}`,
  description:
    "View local browser storage usage on Kaptions.in.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <PublicPageShell
      eyebrow="Browser Storage"
      title="Cookies & Local Storage"
      description="Clear summary of how Kaptions.in uses local browser storage with zero tracking cookies."
    >
      <DraftLegalBanner />
      <CookiePreferences />
    </PublicPageShell>
  );
}
