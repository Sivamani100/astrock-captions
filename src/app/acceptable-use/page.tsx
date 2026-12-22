import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Acceptable Use Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Rules prohibiting unlawful content, automated abuse, and circumvention of upload limits.",
};

export default function AcceptableUsePage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Acceptable Use Policy"
      description={`Standards governing lawful use of ${SITE_CONFIG.productName}.`}
    >
      <DraftLegalBanner />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Prohibited Content &amp; Activity
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Child sexual exploitation or non-consensual intimate media.</li>
            <li>
              Audio/video uploaded without rights or speaker authorization where
              required by law.
            </li>
            <li>
              Automated scraping, flood requests against{" "}
              <code className="font-mono">/api/transcribe</code>, or attempts to
              bypass size/duration limits.
            </li>
            <li>Malware distribution, phishing payloads, or credential stuffing.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Enforcement &amp; Reporting Abuse
          </h2>
          <p>
            Violations may lead to rate limiting or access blocks once accounts
            are active. Report suspected abuse via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Contact Support
            </Link>{" "}
            or our{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Officer
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
