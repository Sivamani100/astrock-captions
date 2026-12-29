import type { Metadata } from "next";
import { ClearLocalDataButton } from "@/components/legal/ClearLocalDataButton";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Clear Browser Data | ${SITE_CONFIG.productName}`,
  description:
    "Delete saved project drafts and preferences stored locally in your browser on Kaptions.in.",
  alternates: { canonical: "/data-deletion" },
};

export default function DataDeletionPage() {
  return (
    <PublicPageShell
      eyebrow="Local Data Control"
      title="Clear Browser Data"
      description={`${SITE_CONFIG.productName} stores drafts only in your browser — nothing is saved in the cloud.`}
    >
      <DraftLegalBanner />

      <div className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Zero Server Storage
          </h2>
          <p>
            No source videos, user accounts, or saved projects are stored on{" "}
            {SITE_CONFIG.domain} servers. Everything stays inside your own browser.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Delete Saved Browser Projects &amp; Preferences
          </h2>
          <p>
            Saved drafts and theme settings live only inside your browser&apos;s
            local storage on this device. Click below to clear them anytime:
          </p>
          <ClearLocalDataButton />
        </section>
      </div>
    </PublicPageShell>
  );
}
