import type { Metadata } from "next";
import Link from "next/link";
import { AbuseReportForm } from "@/components/legal/AbuseReportForm";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Copyright Policy | ${SITE_CONFIG.productName}`,
  description:
    "Creator ownership and copyright notice workflow on Kaptions.in.",
  alternates: { canonical: "/copyright" },
};

export default function CopyrightPage() {
  return (
    <PublicPageShell
      eyebrow="Policy"
      title="Copyright Policy"
      description="Creators keep full rights to their content on Kaptions.in."
    >
      <DraftLegalBanner />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Creator Ownership
          </h2>
          <p>
            {SITE_CONFIG.productName} runs in your browser and does not host user
            videos. Creators retain full ownership of all source videos, captions,
            and exported files.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Submitting a Notice
          </h2>
          <p>
            Submit any copyright concern below or reach our{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Contact
            </Link>{" "}
            at {SITE_CONFIG.supportEmail}.
          </p>
        </section>

        <AbuseReportForm />
      </article>
    </PublicPageShell>
  );
}
