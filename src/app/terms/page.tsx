import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Terms of Use | ${SITE_CONFIG.productName}`,
  description:
    "Simple terms of use for Kaptions (Kaptions.in) covering content ownership and lawful use.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PublicPageShell
      eyebrow="Terms"
      title="Terms of Use"
      description={`Guidelines for using ${SITE_CONFIG.productName} (${SITE_CONFIG.domain}).`}
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Free Browser Studio
          </h2>
          <p>
            {SITE_CONFIG.productName} ({SITE_CONFIG.domain}) is a free,
            browser-based video caption studio with no pricing plans, no accounts,
            and no watermarks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Content Ownership
          </h2>
          <p>
            You retain 100% ownership of your videos, edited captions, and
            exported MP4, SRT, WebVTT, and TXT files. Please make sure you hold
            rights or permission for the videos you caption.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Acceptable Use
          </h2>
          <p>
            You agree to use {SITE_CONFIG.productName} lawfully and respect the
            rules in our{" "}
            <Link href="/acceptable-use" className="text-[var(--color-accent)] underline">
              Acceptable Use Policy
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
