import type { Metadata } from "next";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { BillingStatusClient } from "@/components/billing/BillingStatusClient";

export const metadata: Metadata = {
  title: "Payment Pending Confirmation | KapnCut",
  robots: { index: false, follow: false },
};

export default async function PaymentPendingPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  return (
    <AppWorkspaceShell
      eyebrow="Billing"
      title="Waiting on UPI Bank Confirmation."
      description="YouPI-PG webhooks and UTR checks confirm once bank credit arrives. Avoid duplicate payments for 2–3 minutes."
      activeTab="billing"
    >
      <BillingStatusClient orderId={orderId ?? null} />
    </AppWorkspaceShell>
  );
}
