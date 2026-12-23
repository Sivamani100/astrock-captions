import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Contact | ${SITE_CONFIG.productName}`,
  description:
    "Contact Arkio Labs for support, billing help, bug reports, or privacy requests.",
};

export default function ContactPage() {
  return (
    <PublicPageShell
      eyebrow="Contact & Support"
      title="Talk Directly With the Team."
      description="Reach us for video caption troubleshooting, bug reports, billing inquiries, or data deletion notices."
      heroImage="/asserts/visual-security.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
    >
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <ContactForm />

        <aside className="space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            Business &amp; Support Details
          </h2>
          <p className="text-[14px] text-[var(--color-fg-muted)]">
            Required details for customer support and Razorpay merchant
            verification are listed below. Placeholders mark pending business inputs:
          </p>
          <dl className="space-y-3 text-[14px]">
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Organization</dt>
              <dd className="text-[var(--color-fg-muted)]">
                {SITE_CONFIG.companyName} ({SITE_CONFIG.needsInput.legalEntity})
              </dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Support Email</dt>
              <dd className="text-[var(--color-fg-muted)]">
                {SITE_CONFIG.needsInput.supportEmail}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Phone</dt>
              <dd className="text-[var(--color-fg-muted)]">
                {SITE_CONFIG.needsInput.supportPhone}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Address</dt>
              <dd className="text-[var(--color-fg-muted)]">
                {SITE_CONFIG.needsInput.registeredAddress}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Expected Reply Time</dt>
              <dd className="text-[var(--color-fg-muted)]">
                {SITE_CONFIG.needsInput.supportHours}
              </dd>
            </div>
          </dl>

          <div className="border-t border-[var(--color-line)] pt-4 text-[13px] text-[var(--color-fg-muted)]">
            Looking for quick fixes first? Check{" "}
            <Link href="/troubleshooting" className="text-[var(--color-accent)] underline">
              Troubleshooting
            </Link>{" "}
            or{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Officer details
            </Link>
            .
          </div>
        </aside>
      </div>
    </PublicPageShell>
  );
}
