import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Grievance Contact | ${SITE_CONFIG.productName}`,
  description:
    "Contact details for privacy notices, copyright reports, and user complaints on Kaptions.in.",
  alternates: { canonical: "/grievance" },
};

export default function GrievancePage() {
  return (
    <PublicPageShell
      eyebrow="Contact"
      title="Grievance Redressal"
      description={`Direct contact channel for privacy or content notices on ${SITE_CONFIG.domain}.`}
    >
      <DraftLegalBanner />

      <div className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Service
            </dt>
            <dd className="mt-1">
              {SITE_CONFIG.productName} ({SITE_CONFIG.domain})
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Support Email
            </dt>
            <dd className="mt-1">{SITE_CONFIG.supportEmail}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Security Contact
            </dt>
            <dd className="mt-1">{SITE_CONFIG.securityContact}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--color-fg)]">
              Online Form
            </dt>
            <dd className="mt-1">
              <Link href="/contact" className="text-[var(--color-accent)] underline">
                Submit Notice via Contact Form →
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </PublicPageShell>
  );
}
