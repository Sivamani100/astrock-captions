import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Acceptable Use | ${SITE_CONFIG.productName}`,
  description:
    "Guidelines for responsible and lawful use of Kaptions.in.",
  alternates: { canonical: "/acceptable-use" },
};

export default function AcceptableUsePage() {
  return (
    <PublicPageShell
      eyebrow="Policy"
      title="Acceptable Use Policy"
      description={`Guidelines for using ${SITE_CONFIG.productName} (${SITE_CONFIG.domain}).`}
    >
      <DraftLegalBanner />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Responsible Use
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Do not process unlawful or non-consensual media.</li>
            <li>Only caption recordings for which you hold rights or speaker permission.</li>
            <li>Do not run automated scripts or abusive traffic against the website.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Reporting Issues
          </h2>
          <p>
            You can report concerns anytime via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Contact
            </Link>{" "}
            or our{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Contact
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
