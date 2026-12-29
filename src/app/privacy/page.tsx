import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.productName}`,
  description:
    "How Kaptions.in handles video, speech audio, and browser-only local storage with zero cloud saving.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Privacy"
      title="Privacy Policy"
      description={`How ${SITE_CONFIG.productName} handles your videos, audio, and browser storage on ${SITE_CONFIG.domain}.`}
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Browser-Only Video Handling
          </h2>
          <p>
            On {SITE_CONFIG.productName} ({SITE_CONFIG.domain}), your video file
            stays strictly inside your browser tab and is never uploaded to a cloud
            media server. Audio is extracted locally in your browser and sent only
            as temporary audio segments for speech recognition without permanent
            server storage.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. No Accounts &amp; No Cloud Saving
          </h2>
          <p>
            {SITE_CONFIG.productName} does not require accounts, passwords, or
            cloud profiles. Saved project drafts, theme settings, and favorite
            styles stay solely in your browser&apos;s local storage on your own device.
            You can clear all local data anytime at{" "}
            <Link href="/data-deletion" className="text-[var(--color-accent)] underline">
              Clear Browser Data
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. No AI Model Training
          </h2>
          <p>
            {SITE_CONFIG.productName} does not use your videos, voice audio, or
            captions to train AI models. Review{" "}
            <Link href="/processors" className="text-[var(--color-accent)] underline">
              Data Flow
            </Link>{" "}
            for full transparency.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            4. Contact
          </h2>
          <p>
            Questions about privacy? Reach us at {SITE_CONFIG.supportEmail} or via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Contact
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
