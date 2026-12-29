import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Contact | ${SITE_CONFIG.productName}`,
  description:
    "Contact the Kaptions team for help, feature suggestions, bug reports, or privacy questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PublicPageShell
      eyebrow="Contact & Support"
      title="Get in Touch."
      description="Reach out for help with captions, bug reports, feature requests, or privacy questions."
      heroImage="/asserts/visual-security.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
    >
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <ContactForm />

        <aside className="space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            {SITE_CONFIG.productName} Details
          </h2>
          <dl className="space-y-3 text-[14px]">
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Website</dt>
              <dd className="text-[var(--color-fg-muted)]">{SITE_CONFIG.domain}</dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Support Email</dt>
              <dd className="text-[var(--color-fg-muted)]">{SITE_CONFIG.supportEmail}</dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-fg)]">Security Contact</dt>
              <dd className="text-[var(--color-fg-muted)]">{SITE_CONFIG.securityContact}</dd>
            </div>
          </dl>

          <div className="border-t border-[var(--color-line)] pt-4 text-[13px] text-[var(--color-fg-muted)]">
            Looking for quick answers? Visit{" "}
            <Link href="/troubleshooting" className="text-[var(--color-accent)] underline">
              Troubleshooting
            </Link>{" "}
            or{" "}
            <Link href="/help" className="text-[var(--color-accent)] underline">
              Help Centre
            </Link>
            .
          </div>
        </aside>
      </div>
    </PublicPageShell>
  );
}
