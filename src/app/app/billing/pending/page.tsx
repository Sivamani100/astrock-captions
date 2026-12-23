import type { Metadata } from "next";
import Link from "next/link";
import { Clock } from "lucide-react";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";

export const metadata: Metadata = {
  title: "Payment Pending Confirmation | KapnCut",
  robots: { index: false, follow: false },
};

export default function PaymentPendingPage() {
  return (
    <AppWorkspaceShell
      eyebrow="Billing"
      title="Waiting on Payment Confirmation."
      description="UPI / netbanking webhooks occasionally arrive a few seconds after checkout closes."
      activeTab="billing"
    >
      <div className="max-w-lg space-y-5 rounded-[24px] border border-amber-500/35 bg-[var(--color-card)] p-6 sm:p-8">
        <Clock className="h-8 w-8 text-amber-500" />
        <p className="text-[15px] text-[var(--color-fg-muted)]">
          Please avoid initiating duplicate payments for 2–3 minutes while our
          idempotent Razorpay webhook verifies the payment state in Postgres.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/app/billing" className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white">
            Refresh Billing Status
          </Link>
          <Link href="/refund-policy" className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]">
            Duplicate Charge Refund Policy
          </Link>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
