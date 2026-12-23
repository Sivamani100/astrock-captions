import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";

export const metadata: Metadata = {
  title: "Payment Success | KapnCut",
  robots: { index: false, follow: false },
};

export default function PaymentSuccessPage() {
  return (
    <AppWorkspaceShell
      eyebrow="Billing"
      title="Payment Verified."
      description="Your subscription minutes are active immediately and your invoice is archived under Billing."
      activeTab="billing"
    >
      <div className="max-w-lg space-y-5 rounded-[24px] border border-emerald-500/35 bg-[var(--color-card)] p-6 sm:p-8">
        <CheckCircle2 className="h-8 w-8 text-emerald-500" />
        <p className="text-[15px] text-[var(--color-fg-muted)]">
          Thank you for upgrading. You can start processing longer clips in Studio
          or review invoices and monthly usage anytime.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/app" className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white">
            Open App
          </Link>
          <Link href="/app/billing/invoices" className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]">
            View Invoices
          </Link>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
