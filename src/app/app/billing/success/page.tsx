import type { Metadata } from "next";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { BillingStatusClient } from "@/components/billing/BillingStatusClient";

export const metadata: Metadata = {
  title: "Payment Status | KapnCut",
  robots: { index: false, follow: false },
};

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  return (
    <AppWorkspaceShell
      eyebrow="YouPI-PG Return"
      title="Checkout Status & Verification."
      description="Plans unlock once server-verified YouPI-PG settlement webhook or admin bank confirmation completes."
      activeTab="billing"
    >
      <BillingStatusClient orderId={orderId ?? null} />
    </AppWorkspaceShell>
  );
}
