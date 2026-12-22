import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Grievance Officer (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Designated Grievance Redressal Officer details and response timeline for Arkio Labs.",
};

export default function GrievancePage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft) · India Compliance"
      title="Grievance Redressal"
      description={`Contact channel for complaints, DPDP rights notices, and IT Rules compliance at ${SITE_CONFIG.companyName}.`}
    >
      <DraftLegalBanner />

      <div className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Designated Officer
            </dt>
            <dd className="mt-1">{SITE_CONFIG.needsInput.grievanceOfficer}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Registered Office
            </dt>
            <dd className="mt-1">{SITE_CONFIG.needsInput.registeredAddress}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Acknowledgement &amp; Resolution SLA
            </dt>
            <dd className="mt-1">
              [NEEDS INPUT: Specify acknowledgement window (e.g. 24 hours) and
              redressal resolution deadline within IT Rules / DPDP limits.]
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Direct Submission
            </dt>
            <dd className="mt-1">
              <Link href="/contact" className="text-[var(--color-accent)] underline">
                Submit Grievance Notice via Contact Form →
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </PublicPageShell>
  );
}
