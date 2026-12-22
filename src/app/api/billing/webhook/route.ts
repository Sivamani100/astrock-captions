import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "RAZORPAY_WEBHOOK_SECRET not configured." },
      { status: 503 }
    );
  }

  const signatureHeader = request.headers.get("x-razorpay-signature");
  const rawBody = await request.text();

  if (
    !verifyRazorpayWebhookSignature({
      rawBody,
      signatureHeader,
      webhookSecret,
    })
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  let parsed: { event?: string; payload?: Record<string, unknown> };
  try {
    parsed = JSON.parse(rawBody) as {
      event?: string;
      payload?: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const eventId =
    request.headers.get("x-razorpay-event-id") ??
    `${parsed.event ?? "unknown"}:${Buffer.from(rawBody.slice(0, 64)).toString("base64")}`;

  const admin = createAdminClient();
  if (admin) {
    const { data: existing } = await admin
      .from("webhook_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    await admin.from("webhook_events").insert({
      provider: "razorpay",
      event_id: eventId,
      event_type: parsed.event ?? "unknown",
      payload: parsed as unknown as NonNullable<Json>,
    });
  }

  return NextResponse.json({ ok: true, received: parsed.event ?? "unknown" });
}
