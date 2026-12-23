import { NextResponse } from "next/server";
import { fulfillYoupiPayment } from "@/lib/billing/fulfill";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { getYoupiEnvConfig, verifyYoupiWebhookSignature } from "@/lib/youpi";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const cfg = getYoupiEnvConfig();
  if (!cfg.webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "YOUPI_WEBHOOK_SECRET not configured." },
      { status: 503 }
    );
  }

  const signatureHeader = request.headers.get("x-gateway-signature");
  const signatureV2Header = request.headers.get("x-gateway-signature-v2");
  const timestampHeader = request.headers.get("x-gateway-timestamp");
  const deliveryIdHeader = request.headers.get("x-gateway-delivery-id");

  const rawBody = await request.text();

  const verification = verifyYoupiWebhookSignature({
    rawBody,
    signatureHeader,
    signatureV2Header,
    timestampHeader,
    deliveryIdHeader,
    webhookSecret: cfg.webhookSecret,
  });

  if (!verification.valid || !verification.payload) {
    return NextResponse.json(
      { ok: false, error: verification.reason ?? "Invalid webhook signature." },
      { status: 400 }
    );
  }

  const payload = verification.payload;
  const eventType = String(payload.event ?? "UNKNOWN").toUpperCase();
  const deliveryId =
    deliveryIdHeader?.trim() ||
    payload.deliveryId ||
    `${eventType}:${payload.paymentId ?? payload.orderId}:${payload.timestamp ?? Date.now()}`;

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        ok: false,
        error: "SUPABASE_SECRET_KEY is required on the server to persist webhooks.",
      },
      { status: 503 }
    );
  }

  // Deduplicate idempotently on X-Gateway-Delivery-Id
  const { data: existingEvent } = await admin
    .from("webhook_events")
    .select("id")
    .eq("event_id", deliveryId)
    .maybeSingle();

  if (existingEvent) {
    return NextResponse.json({ ok: true, duplicate: true, deliveryId });
  }

  await admin.from("webhook_events").insert({
    provider: "youpi",
    event_id: deliveryId,
    event_type: eventType,
    payload: payload as unknown as NonNullable<Json>,
  });

  if (!payload.orderId) {
    return NextResponse.json({ ok: true, received: eventType, matchedOrder: false });
  }

  const { data: paymentRow } = await admin
    .from("payments")
    .select("*")
    .eq("order_id", payload.orderId)
    .maybeSingle();

  if (!paymentRow) {
    return NextResponse.json({ ok: true, received: eventType, matchedOrder: false });
  }

  // Verify amountPaise & currency strictly against the server-created Postgres order
  const incomingPaise = Math.round(Number(payload.amountPaise));
  const incomingCurrency = String(payload.currency ?? "INR").toUpperCase();

  if (
    !Number.isFinite(incomingPaise) ||
    incomingPaise !== paymentRow.amount ||
    incomingCurrency !== paymentRow.currency.toUpperCase()
  ) {
    await admin
      .from("payments")
      .update({
        status: "manual_review",
        utr: payload.utr || paymentRow.utr,
        verification_note: `Webhook amount/currency mismatch (got ${incomingPaise} ${incomingCurrency}, expected ${paymentRow.amount} ${paymentRow.currency})`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", paymentRow.id);

    return NextResponse.json(
      { ok: false, error: "Order amount mismatch" },
      { status: 409 }
    );
  }

  if (eventType === "RECONCILED") {
    await fulfillYoupiPayment({
      payment: paymentRow,
      utr: payload.utr ?? null,
      gatewayPaymentId: payload.paymentId ?? null,
      note: "Activated via YouPI-PG RECONCILED webhook",
    });
  } else if (eventType === "OBSERVED_SUCCESS") {
    if (cfg.autoActivateOnObserved) {
      await fulfillYoupiPayment({
        payment: paymentRow,
        utr: payload.utr ?? null,
        gatewayPaymentId: payload.paymentId ?? null,
        note: "Activated via YouPI-PG OBSERVED_SUCCESS webhook",
      });
    } else {
      await admin
        .from("payments")
        .update({
          status: "observed",
          utr: payload.utr || paymentRow.utr,
          gateway_payment_id: payload.paymentId || paymentRow.gateway_payment_id,
          verification_note:
            "Bank alert observed by YouPI-PG; awaiting bank statement RECONCILED or admin check",
          updated_at: new Date().toISOString(),
        })
        .eq("id", paymentRow.id)
        .not("status", "in", '("paid","captured","refunded")');
    }
  } else if (eventType === "MANUAL_REVIEW") {
    await admin
      .from("payments")
      .update({
        status: "manual_review",
        utr: payload.utr || paymentRow.utr,
        gateway_payment_id: payload.paymentId || paymentRow.gateway_payment_id,
        verification_note:
          "Customer submitted UPI UTR for manual bank statement review",
        updated_at: new Date().toISOString(),
      })
      .eq("id", paymentRow.id)
      .not("status", "in", '("paid","captured","refunded")');
  } else if (
    eventType === "FAILED" ||
    eventType === "EXPIRED" ||
    eventType === "CANCELLED"
  ) {
    await admin
      .from("payments")
      .update({
        status: eventType.toLowerCase(),
        gateway_payment_id: payload.paymentId || paymentRow.gateway_payment_id,
        verification_note: `YouPI-PG session ended with ${eventType}`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", paymentRow.id)
      .not("status", "in", '("paid","captured","refunded")');
  }

  return NextResponse.json({ ok: true, received: eventType, deliveryId });
}
