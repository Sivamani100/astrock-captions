import { NextResponse } from "next/server";
import { z } from "zod";
import { fulfillYoupiPayment } from "@/lib/billing/fulfill";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const runtime = "nodejs";

const VerifySchema = z.object({
  paymentId: z.number().int().positive(),
  action: z.enum(["approve", "reject"]),
  note: z.string().trim().max(400).optional(),
  utr: z.string().trim().max(64).optional(),
});

export async function POST(request: Request) {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (claims.app_metadata?.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = VerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin payment verification payload." },
      { status: 400 }
    );
  }

  const { paymentId, action, note, utr } = parsed.data;
  if (action === "reject" && (!note || note.length < 3)) {
    return NextResponse.json(
      { ok: false, error: "A rejection reason is required." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  if (!admin) {
    // Fallback cleanly via SECURITY INVOKER admin_decide_payment RPC guarded by JWT app_metadata.role = 'admin' + RLS
    const supabase = await createClient();
    const { data: rpcData, error: rpcErr } = await supabase.rpc(
      "admin_decide_payment",
      {
        p_payment_id: paymentId,
        p_action: action,
        p_utr: utr ?? null,
        p_note:
          note ||
          (action === "approve"
            ? `Manually verified against bank statement by admin (${claims.email ?? claims.sub})`
            : null),
      }
    );

    if (rpcErr) {
      return NextResponse.json(
        { ok: false, error: rpcErr.message },
        { status: 500 }
      );
    }

    const resultObj =
      rpcData && typeof rpcData === "object" && !Array.isArray(rpcData)
        ? (rpcData as Record<string, unknown>)
        : {};
    if (!resultObj.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            typeof resultObj.error === "string"
              ? resultObj.error
              : "Admin payment decision failed.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      status:
        typeof resultObj.status === "string"
          ? resultObj.status
          : action === "approve"
            ? "paid"
            : "rejected",
    });
  }

  const { data: paymentRow } = await admin
    .from("payments")
    .select("*")
    .eq("id", paymentId)
    .maybeSingle();

  if (!paymentRow) {
    return NextResponse.json(
      { ok: false, error: "Payment record not found." },
      { status: 404 }
    );
  }

  if (action === "approve") {
    const result = await fulfillYoupiPayment({
      payment: paymentRow,
      utr: utr || paymentRow.utr,
      note:
        note ||
        `Manually verified against bank statement by admin (${claims.email ?? claims.sub})`,
    });
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error ?? "Failed to activate payment." },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, status: "paid" });
  }

  await admin
    .from("payments")
    .update({
      status: "rejected",
      verification_note: `Rejected by admin (${claims.email ?? claims.sub}): ${note}`,
      updated_at: new Date().toISOString(),
    })
    .eq("id", paymentRow.id)
    .not("status", "in", '("paid","captured","refunded")');

  return NextResponse.json({ ok: true, status: "rejected" });
}
