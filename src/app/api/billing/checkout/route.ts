import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { resolvePlanCheckout, type BillingInterval } from "@/config/plans";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import { createYoupiPaymentSession, getYoupiEnvConfig } from "@/lib/youpi";

export const runtime = "nodejs";

const CheckoutBodySchema = z.object({
  planId: z.string().min(1).max(64),
  interval: z
    .enum(["once", "one_time", "weekly", "monthly", "yearly"])
    .default("monthly"),
});

function resolveSiteOrigin(request: Request): string {
  const reqOrigin = request.headers.get("origin");
  if (reqOrigin) {
    try {
      return new URL(reqOrigin).origin;
    } catch {
      // fall through
    }
  }
  const urlOrigin = new URL(request.url).origin;
  if (urlOrigin && !urlOrigin.includes("0.0.0.0")) {
    return urlOrigin;
  }
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // fall through
    }
  }
  return "https://kapncut.vercel.app";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    key: `billing-checkout:${ip}`,
    maxRequests: 15,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many checkout attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return NextResponse.json(
      { ok: false, error: "Please sign in before checking out." },
      { status: 401 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request JSON." },
      { status: 400 }
    );
  }

  const parsed = CheckoutBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid plan or billing interval." },
      { status: 400 }
    );
  }

  const checkoutItem = resolvePlanCheckout(
    parsed.data.planId,
    parsed.data.interval as BillingInterval
  );
  if (!checkoutItem) {
    return NextResponse.json(
      { ok: false, error: "Selected plan is not purchasable." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Enforce Feel It "once per account" rule strictly on server
  if (checkoutItem.plan.oncePerAccount) {
    const { data: priorFeelIt } = await supabase
      .from("payments")
      .select("id")
      .eq("user_id", claims.sub)
      .eq("plan_id", checkoutItem.plan.id)
      .in("status", ["paid", "captured"])
      .limit(1)
      .maybeSingle();

    if (priorFeelIt) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Feel It (₹15) is limited to once per account and has already been redeemed.",
        },
        { status: 409 }
      );
    }
  }

  const youpi = getYoupiEnvConfig();
  let activeUpi: {
    id: string;
    upi_id: string;
    payee_display_name: string;
    bank_name: string;
  } | null = null;

  if (!youpi.configured) {
    const { data: upiRows } = await supabase.rpc("get_active_receiving_upi");
    activeUpi = Array.isArray(upiRows) && upiRows.length > 0 ? upiRows[0]! : null;

    if (!activeUpi) {
      return NextResponse.json(
        {
          ok: false,
          code: "PAYMENT_DESTINATION_MISSING",
          error:
            "No receiving UPI / bank account is configured yet. An admin must add an active UPI ID at /admin (or connect external YouPI-PG in server env).",
        },
        { status: 503 }
      );
    }
  }

  const siteOrigin = resolveSiteOrigin(request);

  if (!youpi.configured && activeUpi) {
    // Expire user's own stale (>5 min) pending Direct UPI attempts and reuse fresh (<5 min) same-plan checkout
    const fiveMinAgoIso = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    await supabase
      .from("payments")
      .update({
        status: "expired",
        verification_note: "Checkout timed out before bank receipt",
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", claims.sub)
      .eq("gateway", "youpi_direct_upi")
      .eq("status", "pending")
      .lt("created_at", fiveMinAgoIso);

    const { data: reusable } = await supabase
      .from("payments")
      .select("order_id")
      .eq("user_id", claims.sub)
      .eq("gateway", "youpi_direct_upi")
      .eq("plan_id", checkoutItem.plan.id)
      .eq("amount", checkoutItem.amountPaise)
      .eq("status", "pending")
      .gte("created_at", fiveMinAgoIso)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (reusable?.order_id) {
      return NextResponse.json({
        ok: true,
        orderId: reusable.order_id,
        mode: "direct_upi",
        checkoutUrl: `${siteOrigin}/app/billing/pay/${encodeURIComponent(reusable.order_id)}`,
        status: "pending",
      });
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, email")
    .eq("id", claims.sub)
    .maybeSingle();

  const orderId = `KC-${checkoutItem.plan.id.toUpperCase()}-${crypto
    .randomBytes(5)
    .toString("hex")
    .toUpperCase()}`;

  const { data: paymentRow, error: insertErr } = await supabase
    .from("payments")
    .insert({
      user_id: claims.sub,
      plan_id: checkoutItem.plan.id,
      amount: checkoutItem.amountPaise,
      currency: "INR",
      gateway: youpi.configured ? "youpi" : "youpi_direct_upi",
      order_id: orderId,
      billing_interval: checkoutItem.billingInterval,
      status: "pending",
      metadata: {
        planName: checkoutItem.plan.name,
        billingInterval: checkoutItem.billingInterval,
        captionSeconds: checkoutItem.plan.captionSeconds,
        userId: claims.sub,
        checkoutMode: youpi.configured ? "external_youpi" : "direct_upi",
        ...(activeUpi
          ? {
              receivingAccountId: activeUpi.id,
              receivingUpiId: activeUpi.upi_id,
              receivingPayeeName: activeUpi.payee_display_name,
              receivingBankName: activeUpi.bank_name,
            }
          : {}),
      },
    })
    .select("*")
    .single();

  if (insertErr || !paymentRow) {
    return NextResponse.json(
      { ok: false, error: insertErr?.message ?? "Could not record order." },
      { status: 500 }
    );
  }

  // Built-in KapnCut Direct UPI QR checkout when external YouPI-PG server URL is not configured
  if (!youpi.configured && activeUpi) {
    return NextResponse.json({
      ok: true,
      orderId,
      mode: "direct_upi",
      checkoutUrl: `${siteOrigin}/app/billing/pay/${encodeURIComponent(orderId)}`,
      status: "pending",
    });
  }

  const returnUrl = `${siteOrigin}/app/billing/success?orderId=${encodeURIComponent(orderId)}`;

  try {
    const session = await createYoupiPaymentSession({
      orderId,
      amountInPaise: checkoutItem.amountPaise,
      currency: "INR",
      description: `KapnCut ${checkoutItem.plan.name} (${checkoutItem.billingInterval})`,
      returnUrl,
      customer: {
        name: profile?.display_name ?? undefined,
        email: profile?.email ?? claims.email ?? undefined,
      },
      metadata: {
        kapncutOrderId: orderId,
        planId: checkoutItem.plan.id,
        billingInterval: checkoutItem.billingInterval,
        userId: claims.sub,
      },
      idempotencyKey: `kc_idem_${orderId}`,
    });

    await supabase
      .from("payments")
      .update({
        gateway_payment_id: session.paymentId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", paymentRow.id);

    return NextResponse.json({
      ok: true,
      orderId,
      paymentId: session.paymentId,
      checkoutUrl: session.checkoutUrl,
      status: session.status,
      queuePosition: session.queuePosition ?? null,
    });
  } catch (err) {
    await supabase
      .from("payments")
      .update({
        status: "failed",
        verification_note:
          err instanceof Error ? err.message : "YouPI-PG checkout session failed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", paymentRow.id);

    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Could not reach YouPI-PG checkout server.",
      },
      { status: 502 }
    );
  }
}
