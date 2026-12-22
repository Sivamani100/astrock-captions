import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Shipping & Delivery Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Digital software service delivery policy confirming instant online access with zero physical shipping.",
};

export default function ShippingPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft) · Razorpay Compliance"
      title="Shipping & Digital Delivery Policy"
      description="All features and subtitle exports are delivered digitally in your browser—no physical goods are shipped."
    >
      <DraftLegalBanner />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. 100% Digital Delivery
          </h2>
          <p>
            {SITE_CONFIG.productName} is a browser-accessible SaaS application
            operated by {SITE_CONFIG.companyName}. No physical hardware, discs, or
            parcels are manufactured or shipped, and there are zero courier or
            shipping fees.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Delivery Timeline
          </h2>
          <p>
            Browser Studio access and subtitle file downloads (.srt and .vtt) are
            available immediately after browser processing completes. When paid
            plans launch with Razorpay, plan entitlements activate automatically
            upon webhook payment confirmation (typically within seconds).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Delayed Activation Support
          </h2>
          <p>
            If a future paid order payment is debited but not reflected promptly,
            contact{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Support
            </Link>{" "}
            with your payment reference ID or reach{" "}
            {SITE_CONFIG.needsInput.supportEmail}.
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
