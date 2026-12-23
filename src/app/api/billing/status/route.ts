import { NextResponse } from "next/server";
import { fulfillYoupiPayment } from "@/lib/billing/fulfill";
import { pollGmailBankAlertsForOrder } from "@/lib/billing/gmailImapPoller";
import { getBillingSyncDiagnostics } from "@/lib/billing/syncDiagnostics";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import { getYoupiEnvConfig, getYoupiPaymentStatus } from "@/lib/youpi";

export const runtime = "nodejs";

const DIRECT_UPI_TTL_MS = 5 * 60 * 1000;

export async function GET(request: Request) {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId")?.trim();
  if (!orderId) {
    return NextResponse.json(
      { ok: false, error: "Missing orderId parameter." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data: payment, error } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (error || !payment) {
    return NextResponse.json(
      { ok: false, error: "Order not found." },
      { status: 404 }
    );
  }

  // Expire abandoned Direct UPI sessions strictly after 5 minutes if money has not arrived
  const createdMs = new Date(payment.created_at).getTime();
  const expiresAtMs = createdMs + DIRECT_UPI_TTL_MS;
  if (
    payment.gateway === "youpi_direct_upi" &&
    payment.status === "pending" &&
    Date.now() > expiresAtMs
  ) {
    await supabase
      .from("payments")
      .update({
        status: "expired",
        verification_note: "Checkout timed out after 5 minutes without payment receipt",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id)
      .eq("status", "pending");
  }

  const syncDiagnostics = getBillingSyncDiagnostics();

  // Built-in Gmail IMAP Bank Alert check when configured alongside SUPABASE_SECRET_KEY
  if (
    syncDiagnostics.hasGmailImap &&
    syncDiagnostics.hasAdminKey &&
    !["paid", "captured", "failed", "expired", "cancelled", "rejected"].includes(
      payment.status
    )
  ) {
    await pollGmailBankAlertsForOrder(payment);
  }

  // Server-to-server status sync for external YouPI-PG sessions
  if (
    payment.gateway_payment_id &&
    !["paid", "captured", "failed", "expired", "cancelled", "rejected"].includes(
      payment.status
    )
  ) {
    const gatewayDetails = await getYoupiPaymentStatus(payment.gateway_payment_id);
    if (gatewayDetails) {
      const cfg = getYoupiEnvConfig();
      const amountMatches =
        Math.round(Number(gatewayDetails.amountPaise ?? 0)) === payment.amount;
      const currencyMatches =
        (gatewayDetails.currency ?? "INR").toUpperCase() ===
        payment.currency.toUpperCase();

      if (amountMatches && currencyMatches) {
        const gwStatus = String(gatewayDetails.status ?? "").toUpperCase();
        if (gwStatus === "RECONCILED") {
          await fulfillYoupiPayment({
            payment,
            utr: gatewayDetails.utr ?? null,
            gatewayPaymentId: gatewayDetails.paymentId,
            note: "Verified via YouPI-PG RECONCILED settlement status",
          });
        } else if (gwStatus === "OBSERVED_SUCCESS" && cfg.autoActivateOnObserved) {
          await fulfillYoupiPayment({
            payment,
            utr: gatewayDetails.utr ?? null,
            gatewayPaymentId: gatewayDetails.paymentId,
            note: "Verified via YouPI-PG OBSERVED_SUCCESS bank alert",
          });
        } else if (
          gwStatus === "OBSERVED_SUCCESS" &&
          payment.status !== "observed"
        ) {
          await supabase
            .from("payments")
            .update({
              status: "observed",
              utr: gatewayDetails.utr ?? payment.utr,
              verification_note:
                "Bank alert detected; finalizing plan confirmation",
              updated_at: new Date().toISOString(),
            })
            .eq("id", payment.id);
        } else if (
          (gwStatus === "FAILED" ||
            gwStatus === "EXPIRED" ||
            gwStatus === "CANCELLED") &&
          payment.status === "pending"
        ) {
          await supabase
            .from("payments")
            .update({
              status: gwStatus.toLowerCase(),
              updated_at: new Date().toISOString(),
            })
            .eq("id", payment.id);
        }
      }
    }
  }

  const { data: latest } = await supabase
    .from("payments")
    .select("*")
    .eq("id", payment.id)
    .single();

  return NextResponse.json({
    ok: true,
    expiresAt: new Date(expiresAtMs).toISOString(),
    payment: latest ?? payment,
    syncStatus: {
      autoSyncReady: syncDiagnostics.autoSyncReady,
      channelLabel: syncDiagnostics.channelLabel,
    },
  });
}
