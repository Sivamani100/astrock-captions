import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBankCreditAlert } from "@/lib/billing/bankSmsParser";
import { fulfillYoupiPayment } from "@/lib/billing/fulfill";
import { createAdminClient } from "@/lib/supabase/admin";
import { timingSafeEqualHex } from "@/lib/youpi";

export const runtime = "nodejs";

const BankAlertSchema = z.object({
  message: z.string().min(5).max(4096).optional(),
  text: z.string().min(5).max(4096).optional(),
  amountPaise: z.number().int().positive().optional(),
  utr: z.string().trim().max(64).optional(),
  sender: z.string().trim().max(128).optional(),
});

/**
 * Receives real-time bank SMS / Gmail credit alert webhooks forwarded by YouPI Observer APK,
 * MacroDroid/Tasker, or Google Apps Script and automatically verifies & unlocks matching
 * active pending UPI checkout sessions (Razorpay-like automatic confirmation).
 */
export async function POST(request: Request) {
  const configuredSecret = process.env.BANK_ALERT_WEBHOOK_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { ok: false, error: "BANK_ALERT_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  const presentedSecret =
    request.headers.get("x-bank-alert-secret")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!presentedSecret || !timingSafeEqualHex(configuredSecret, presentedSecret)) {
    return NextResponse.json(
      { ok: false, error: "Invalid bank alert webhook secret." },
      { status: 401 }
    );
  }

  let rawJson: unknown;
  try {
    rawJson = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const parsedBody = BankAlertSchema.safeParse(rawJson);
  if (!parsedBody.success) {
    return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }

  const rawText = parsedBody.data.message ?? parsedBody.data.text ?? "";
  let amountPaise = parsedBody.data.amountPaise ?? 0;
  let utr = parsedBody.data.utr?.trim().toUpperCase() || null;

  if (rawText) {
    const sms = parseBankCreditAlert(rawText);
    if (!sms) {
      return NextResponse.json({
        ok: true,
        ignored: true,
        reason: "Message does not represent an incoming credit notification.",
      });
    }
    if (!amountPaise) amountPaise = sms.amountPaise;
    if (!utr && sms.utr) utr = sms.utr;
  }

  if (!amountPaise || amountPaise <= 0) {
    return NextResponse.json(
      { ok: false, error: "Could not determine credited amountPaise." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "SUPABASE_SECRET_KEY is required on the server." },
      { status: 503 }
    );
  }

  // Prevent reusing an already-credited UTR
  if (utr) {
    const { data: dupUtr } = await admin
      .from("payments")
      .select("id, order_id")
      .eq("utr", utr)
      .in("status", ["paid", "captured"])
      .limit(1)
      .maybeSingle();

    if (dupUtr) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        orderId: dupUtr.order_id,
      });
    }
  }

  // Match active pending UPI checkout order created within the last 10 minutes with EXACT amount
  const tenMinAgoIso = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data: candidate } = await admin
    .from("payments")
    .select("*")
    .eq("amount", amountPaise)
    .eq("currency", "INR")
    .in("status", ["pending", "observed", "manual_review"])
    .gte("created_at", tenMinAgoIso)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!candidate) {
    return NextResponse.json({
      ok: true,
      matched: false,
      amountPaise,
      reason: "No active pending checkout order matched that exact amount.",
    });
  }

  const res = await fulfillYoupiPayment({
    payment: candidate,
    utr,
    note: `Verified automatically via Bank Credit Alert${utr ? ` (UTR ${utr})` : ""}`,
  });

  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.error ?? "Fulfillment failed." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    matched: true,
    orderId: candidate.order_id,
    utr,
    amountPaise,
  });
}
