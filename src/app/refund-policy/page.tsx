import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Refund & Cancellation Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Draft Refund and Cancellation Policy covering YouPI-PG UPI orders, one-time passes, subscription cancellations, and duplicate UPI UTR refunds.",
};

export default function RefundPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft) · Direct UPI Compliance"
      title="Refund & Cancellation Policy"
      description="Clear cancellation rules and exact settlement timelines for passes, recurring plans, and UPI payments."
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Plans, Passes &amp; One-Time Purchases
          </h2>
          <p>
            Free Studio (<code className="font-mono">/app</code>) gives 2 caption minutes
            forever with zero payment required. Paid options on{" "}
            <Link href="/pricing" className="text-[var(--color-accent)] underline">
              Pricing
            </Link>{" "}
            (Feel It ₹15 once, Week Pass ₹69 once, Editor ₹299/mo, Editor Pro ₹469/mo,
            Editor MAX ₹969/mo, and Auto Trim +120 min ₹49) settle directly via{" "}
            <strong className="text-[var(--color-fg)]">YouPI-PG direct UPI</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Subscription Cancellation
          </h2>
          <p>
            Cancel anytime from Billing (
            <code className="font-mono">/app/billing/cancel</code>). Cancellation stops
            future cycles cleanly while keeping remaining paid minutes active through
            the end of the current paid period. One-time purchases (Feel It, Week Pass,
            1-month one-time plans, and Top-Ups) never auto-renew and create zero mandates.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Refund Eligibility &amp; Settlement Timelines
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[var(--color-fg)]">Duplicate or uncredited UPI debits:</strong>{" "}
              100% refundable upon verification with your 12-digit UPI UTR reference ID and
              YouPI order ID.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Eligibility window:</strong>{" "}
              Full refund within 7 days of first subscription purchase if fewer than 5 caption
              minutes were consumed. Top-up packs and Feel It (₹15) are non-refundable once credits
              are applied unless debited without activation.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Processing timeline:</strong>{" "}
              Approved refunds are issued back via UPI within 48 hours and settle within{" "}
              <strong className="text-[var(--color-fg)]">3 to 5 working days</strong>{" "}
              depending on your bank.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            4. How to Request a Refund or Reconciliation Check
          </h2>
          <p>
            Submit your 12-digit UPI UTR and order ID via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Contact Support
            </Link>{" "}
            (select Topic: Billing / Refunds) or email{" "}
            {SITE_CONFIG.needsInput.supportEmail}.
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
