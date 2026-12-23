import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";

export const metadata: Metadata = {
  title: "Payment Failed | KapnCut",
  robots: { index: false, follow: false },
};

export default function PaymentFailedPage() {
  return (
    <AppWorkspaceShell
      eyebrow="Billing"
      title="Payment Attempt Was Not Completed."
      description="Your saved caption projects and free Studio access remain untouched."
      activeTab="billing"
    >
      <div className="max-w-lg space-y-5 rounded-[24px] border border-red-500/35 bg-[var(--color-card)] p-6 sm:p-8">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <p className="text-[15px] text-[var(--color-fg-muted)]">
          If your UPI app debited funds without confirmation, share your 12-digit
          UPI UTR reference number with Support so our admin can reconcile it against
          the bank statement immediately or refund duplicates within 5–7 working days.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/app/billing" className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white">
            Return to Billing
          </Link>
          <Link href="/contact" className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]">
            Submit UTR to Support
          </Link>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
