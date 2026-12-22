import type { Metadata } from "next";
import { CookiePreferences } from "@/components/legal/CookiePreferences";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Cookie Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "View essential browser storage keys and manage consent preferences.",
};

export default function CookiesPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Cookie & Browser Storage Policy"
      description="Plain summary of browser cookies and localStorage usage."
    >
      <DraftLegalBanner />
      <CookiePreferences />
    </PublicPageShell>
  );
}
