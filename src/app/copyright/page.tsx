import type { Metadata } from "next";
import Link from "next/link";
import { AbuseReportForm } from "@/components/legal/AbuseReportForm";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Copyright & Takedown Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Content rights responsibility and copyright complaint workflow for Arkio Labs.",
};

export default function CopyrightPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Copyright & Takedown Policy"
      description="Creator rights ownership and how to submit an infringement or takedown notice."
    >
      <DraftLegalBanner />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. User Content Ownership &amp; Warranty
          </h2>
          <p>
            Because raw video extraction occurs inside your browser today,{" "}
            {SITE_CONFIG.companyName} does not host public user video files.
            Users confirm they hold copyright or authorization to transcribe
            every recording submitted, and users own all exported subtitles.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Submitting a Takedown Notice
          </h2>
          <p>
            Report suspected copyright infringement under India&apos;s Copyright
            Act, 1957 or DMCA directly below (stored in Supabase{" "}
            <code className="font-mono">abuse_reports</code>) or contact our{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Officer
            </Link>{" "}
            ({SITE_CONFIG.needsInput.grievanceOfficer}).
          </p>
        </section>

        <AbuseReportForm />
      </article>
    </PublicPageShell>
  );
}
