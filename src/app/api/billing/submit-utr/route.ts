import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const runtime = "nodejs";

const SubmitUtrSchema = z.object({
  orderId: z.string().min(4).max(80),
  utr: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9]{8,24}$/,
      "Enter a valid UPI UTR / transaction reference (8–24 letters/digits, typically 12 digits)."
    ),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    key: `billing-submit-utr:${ip}`,
    maxRequests: 20,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submission attempts. Wait a moment." },
      { status: 429 }
    );
  }

  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = SubmitUtrSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          parsed.error.issues[0]?.message ??
          "Invalid 12-digit UPI UTR reference.",
      },
      { status: 400 }
    );
  }

  const cleanUtr = parsed.data.utr.toUpperCase();
  const { orderId } = parsed.data;

  const supabase = await createClient();
  const { data: payment } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", orderId)
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (!payment) {
    return NextResponse.json(
      { ok: false, error: "Order not found under your account." },
      { status: 404 }
    );
  }

  if (["paid", "captured"].includes(payment.status)) {
    return NextResponse.json({ ok: true, status: "paid" });
  }

  if (!["created", "pending"].includes(payment.status)) {
    return NextResponse.json(
      {
        ok: false,
        error: `This order is currently '${payment.status}' and cannot accept a new UTR.`,
      },
      { status: 409 }
    );
  }

  const meta = (payment.metadata ?? {}) as Record<string, unknown>;
  const destUpi =
    typeof meta.receivingUpiId === "string"
      ? meta.receivingUpiId
      : "configured bank UPI";

  const { error: updateErr } = await supabase
    .from("payments")
    .update({
      utr: cleanUtr,
      status: "manual_review",
      verification_note: `Customer submitted UTR ${cleanUtr} for direct payment to ${destUpi}; awaiting admin bank statement check`,
      updated_at: new Date().toISOString(),
    })
    .eq("id", payment.id)
    .eq("user_id", claims.sub)
    .in("status", ["created", "pending"]);

  if (updateErr) {
    if (updateErr.code === "23505") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This UPI UTR has already been used for another order. Please check your transaction reference.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { ok: false, error: updateErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, status: "manual_review", utr: cleanUtr });
}
