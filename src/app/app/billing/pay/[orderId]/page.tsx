import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { DirectUpiPayClient } from "@/components/billing/DirectUpiPayClient";
import { getBillingSyncDiagnostics } from "@/lib/billing/syncDiagnostics";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import { buildUpiPayUri, formatPaiseToRupees, generateUpiQrDataUrl } from "@/lib/youpi";

export const metadata: Metadata = {
  title: "Pay via Direct UPI | KapnCut",
  robots: { index: false, follow: false },
};

const DIRECT_UPI_TTL_MS = 5 * 60 * 1000;

export default async function DirectUpiPayPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect(`/login?next=${encodeURIComponent(`/app/billing/pay/${orderId}`)}`);
  }

  const supabase = await createClient();
  const { data: payment } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (!payment) {
    return (
      <AppWorkspaceShell
        eyebrow="Direct UPI Checkout"
        title="Order Not Found."
        activeTab="billing"
      >
        <div className="max-w-lg rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <p className="text-sm text-[var(--color-fg-muted)]">
            No payment order matched ID <code className="font-mono">{orderId}</code> under your account.
          </p>
          <Link href="/pricing" className="mt-4 inline-block text-sm text-[#0568fd] underline">
            Return to Pricing
          </Link>
        </div>
      </AppWorkspaceShell>
    );
  }

  const meta = (payment.metadata ?? {}) as Record<string, unknown>;
  let upiId = typeof meta.receivingUpiId === "string" ? meta.receivingUpiId : "";
  let payeeName =
    typeof meta.receivingPayeeName === "string" ? meta.receivingPayeeName : "KapnCut";
  let bankName =
    typeof meta.receivingBankName === "string" ? meta.receivingBankName : "Verified Bank";

  if (!upiId) {
    const { data: upiRows } = await supabase.rpc("get_active_receiving_upi");
    const active = Array.isArray(upiRows) && upiRows.length > 0 ? upiRows[0] : null;
    if (active) {
      upiId = active.upi_id;
      payeeName = active.payee_display_name;
      bankName = active.bank_name;
    }
  }

  if (!upiId) {
    return (
      <AppWorkspaceShell
        eyebrow="Direct UPI Checkout"
        title="Receiving UPI Account Not Configured."
        activeTab="billing"
      >
        <div className="max-w-lg rounded-[24px] border border-amber-500/40 bg-amber-500/10 p-6 text-sm text-[var(--color-fg)]">
          An admin must configure an active settlement UPI ID inside <code className="font-mono">/admin</code> before payments can be received.
        </div>
      </AppWorkspaceShell>
    );
  }

  const planName =
    typeof meta.planName === "string" ? meta.planName : payment.plan_id ?? "KapnCut Plan";
  const upiUri = buildUpiPayUri({
    payeeVpa: upiId,
    payeeName,
    amountInPaise: payment.amount,
    orderId,
    note: `KapnCut ${planName}`,
  });
  const qrDataUrl = await generateUpiQrDataUrl(upiUri);
  const expiresAtIso = new Date(
    new Date(payment.created_at).getTime() + DIRECT_UPI_TTL_MS
  ).toISOString();
  const syncDiag = getBillingSyncDiagnostics();

  return (
    <AppWorkspaceShell
      eyebrow="Direct UPI Checkout"
      title="Scan & Pay via Verified UPI"
      description={
        syncDiag.autoSyncReady
          ? "Live bank alert detection active — your plan unlocks automatically once money arrives."
          : "Pay directly to our verified UPI below, then confirm with your 12-digit UPI reference (UTR)."
      }
      activeTab="billing"
    >
      <DirectUpiPayClient
        orderId={orderId}
        planName={planName}
        amountFormatted={formatPaiseToRupees(payment.amount)}
        upiId={upiId}
        payeeName={payeeName}
        bankName={bankName}
        upiUri={upiUri}
        qrDataUrl={qrDataUrl}
        initialStatus={payment.status}
        expiresAtIso={expiresAtIso}
        autoSyncReady={syncDiag.autoSyncReady}
        syncChannelLabel={syncDiag.channelLabel}
      />
    </AppWorkspaceShell>
  );
}
