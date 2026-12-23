import { NextResponse } from "next/server";
import { fulfillYoupiPayment } from "@/lib/billing/fulfill";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import { getYoupiEnvConfig, getYoupiPaymentStatus } from "@/lib/youpi";

export const runtime = "nodejs";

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

  // Server-to-server status sync if payment is still pending/observed and has a YouPI paymentId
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
          gwStatus === "MANUAL_REVIEW" &&
          payment.status !== "manual_review"
        ) {
          await supabase
            .from("payments")
            .update({
              status: "manual_review",
              utr: gatewayDetails.utr ?? payment.utr,
              verification_note: "Customer submitted UTR; awaiting admin bank verification",
              updated_at: new Date().toISOString(),
            })
            .eq("id", payment.id);
        } else if (gwStatus === "OBSERVED_SUCCESS" && payment.status !== "observed") {
          await supabase
            .from("payments")
            .update({
              status: "observed",
              utr: gatewayDetails.utr ?? payment.utr,
              verification_note:
                "Bank alert observed by YouPI-PG; awaiting statement reconciliation or admin confirm",
              updated_at: new Date().toISOString(),
            })
            .eq("id", payment.id);
        } else if (
          (gwStatus === "FAILED" || gwStatus === "EXPIRED" || gwStatus === "CANCELLED") &&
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
    payment: latest ?? payment,
  });
}
