import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { MAX_FILE_SIZE_BYTES, MAX_VIDEO_DURATION_SECONDS } from "@/config/limits";
import { SITE_CONFIG } from "@/config/site";

const MAX_FILE_SIZE_MB = Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024));
const MAX_VIDEO_DURATION_MINUTES = Math.round(MAX_VIDEO_DURATION_SECONDS / 60);

export const metadata: Metadata = {
  title: `Terms of Service (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Draft Terms of Service for Captio by Arkio Labs covering upload rights, caption ownership, technical limits, and governing law.",
};

export default function TermsPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Terms of Service"
      description={`Conditions governing your use of ${SITE_CONFIG.productName} web tools and Studio.`}
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Service Overview &amp; Technical Limits
          </h2>
          <p>
            {SITE_CONFIG.productName} ({SITE_CONFIG.domain}), operated by{" "}
            {SITE_CONFIG.companyName} ({SITE_CONFIG.needsInput.legalEntity}),
            provides browser-based audio extraction, speech-to-text
            transcription, inline caption editing, and SRT/WebVTT exports.
            Current Studio limits are {MAX_FILE_SIZE_MB} MB and{" "}
            {MAX_VIDEO_DURATION_MINUTES} minutes per MP4, MOV, or WebM file.{" "}
            {SITE_CONFIG.productName} is an independent product and is not
            affiliated with ByteDance Ltd. or CapCut (
            {SITE_CONFIG.needsInput.productName}).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Content Rights &amp; Ownership
          </h2>
          <p>
            By loading a video or audio track into Studio, you confirm that you
            own the recording or hold all necessary licenses and consents from
            speakers appearing in the media. You retain 100% ownership of your
            source media, edited text, and exported .srt/.vtt files.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Acceptable Use &amp; Rate Limits
          </h2>
          <p>
            You agree not to automate bulk requests, circumvent server rate or size
            validations, or process unlawful content as listed in our{" "}
            <Link href="/acceptable-use" className="text-[var(--color-accent)] underline">
              Acceptable Use Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            4. Payments, Refunds &amp; Governing Law
          </h2>
          <p>
            Free Studio provides 2 caption minutes forever without billing. Paid passes,
            top-ups, and subscriptions processed via YouPI-PG follow our{" "}
            <Link href="/refund-policy" className="text-[var(--color-accent)] underline">
              Refund Policy
            </Link>{" "}
            and{" "}
            <Link href="/shipping-policy" className="text-[var(--color-accent)] underline">
              Digital Delivery Policy
            </Link>
            . Governing law &amp; dispute jurisdiction: [NEEDS INPUT: State/City
            jurisdiction under Indian law].
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
