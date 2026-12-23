import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Refund & Cancellation Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Draft Refund and Cancellation Policy covering planned Razorpay subscription cancellations, refund eligibility timelines, and duplicate charge handling.",
};

export default function RefundPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft) · Razorpay Compliance"
      title="Refund & Cancellation Policy"
      description="Clear cancellation rules and exact settlement timelines for future paid plans."
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Current Free Status
          </h2>
          <p>
            Browser App Studio (<code className="font-mono">/app</code>) is currently
            free to use with zero subscription charges. No payments are collected
            until live Razorpay plans are enabled on{" "}
            <Link href="/pricing" className="text-[var(--color-accent)] underline">
              Pricing
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Subscription Cancellation
          </h2>
          <p>
            Once paid plans launch, users will be able to cancel renewals at any
            time before the next billing cycle from Account Billing (
            <code className="font-mono">/app/billing</code>). Cancellation stops
            future auto-debit while keeping remaining paid minutes active through
            the end of the current paid period.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Refund Eligibility &amp; Settlement Timelines
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-[var(--color-fg)]">Eligibility window:</strong>{" "}
              [NEEDS INPUT: Confirm exact full-refund window (e.g., within 7 days of
              first purchase if fewer than X caption minutes were consumed)].
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Duplicate or failed charges:</strong>{" "}
              100% refundable upon verification with the Razorpay payment ID.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Processing timeline:</strong>{" "}
              Approved refunds are initiated within 48 hours and credited to the
              original payment method (UPI, card, or netbanking) within{" "}
              <strong className="text-[var(--color-fg)]">5 to 7 working days</strong>{" "}
              depending on your issuing bank and Razorpay settlement cycles.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            4. How to Request a Refund
          </h2>
          <p>
            Submit your Razorpay payment ID via{" "}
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
