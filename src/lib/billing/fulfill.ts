import { resolvePlanCheckout, type BillingInterval } from "@/config/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];

/**
 * Computes effective account caption allowance in seconds combining:
 * active plan limit + permanent bonus_seconds - ledger consumption.
 */
export async function getEffectiveAccountQuota(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string
): Promise<{
  planId: string;
  planName: string;
  planStatus: string;
  billingInterval: string;
  limitSeconds: number;
  bonusSeconds: number;
  usedSeconds: number;
  remainingSeconds: number;
  currentPeriodEnd: string | null;
}> {
  const [{ data: sub }, { data: profile }, { data: ledger }] =
    await Promise.all([
      supabase
        .from("subscriptions")
        .select("plan_id, status, billing_interval, current_period_end")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("bonus_seconds")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("usage_ledger")
        .select("delta_seconds")
        .eq("user_id", userId),
    ]);

  const rawPlanId = sub?.plan_id ?? "browser-free";
  const periodExpired =
    sub?.current_period_end &&
    rawPlanId !== "browser-free" &&
    rawPlanId !== "feel-it" &&
    new Date(sub.current_period_end).getTime() < Date.now();

  const planId = periodExpired ? "browser-free" : rawPlanId;

  const { data: planRow } = await supabase
    .from("plans")
    .select("name, monthly_seconds_limit")
    .eq("id", planId)
    .maybeSingle();

  const baseLimit = planRow?.monthly_seconds_limit ?? 120;
  const bonusSeconds = Math.max(0, Number(profile?.bonus_seconds ?? 0));
  const usedSeconds = (ledger ?? []).reduce(
    (sum: number, row: { delta_seconds?: number }) =>
      sum + Math.max(0, Number(row.delta_seconds ?? 0)),
    0
  );

  const totalAllowed = baseLimit + bonusSeconds;
  const remainingSeconds = Math.max(0, totalAllowed - usedSeconds);

  return {
    planId,
    planName: planRow?.name ?? "Free",
    planStatus: sub?.status ?? "active",
    billingInterval: sub?.billing_interval ?? "once",
    limitSeconds: baseLimit,
    bonusSeconds,
    usedSeconds,
    remainingSeconds,
    currentPeriodEnd: sub?.current_period_end ?? null,
  };
}

/**
 * Atomically marks a verified YouPI-PG payment as paid, activates subscription or
 * credits stackable bonus seconds, and issues a digital GST-inclusive invoice.
 * Idempotent: safe on duplicate webhook deliveries or return-page verification.
 */
export async function fulfillYoupiPayment(params: {
  payment: PaymentRow;
  utr?: string | null;
  gatewayPaymentId?: string | null;
  note: string;
}): Promise<{ ok: boolean; alreadyPaid?: boolean; error?: string }> {
  const admin = createAdminClient();
  if (!admin) {
    return {
      ok: false,
      error: "SUPABASE_SECRET_KEY is required on the server to activate paid plans.",
    };
  }

  const { payment, utr, gatewayPaymentId, note } = params;
  const nowIso = new Date().toISOString();

  // Check idempotency: if payment was already paid/captured and has an invoice, return safely
  if (payment.status === "paid" || payment.status === "captured") {
    return { ok: true, alreadyPaid: true };
  }

  // Conditional atomic transition so concurrent webhook + manual verification never double-credit
  const { data: updatedPayment, error: payUpdateErr } = await admin
    .from("payments")
    .update({
      status: "paid",
      utr: utr || payment.utr || null,
      gateway_payment_id: gatewayPaymentId || payment.gateway_payment_id || null,
      verification_note: note,
      updated_at: nowIso,
    })
    .eq("id", payment.id)
    .not("status", "in", '("paid","captured","refunded")')
    .select("*")
    .maybeSingle();

  if (payUpdateErr) {
    return { ok: false, error: payUpdateErr.message };
  }
  if (!updatedPayment) {
    return { ok: true, alreadyPaid: true };
  }

  const interval = (payment.billing_interval ?? "monthly") as BillingInterval;
  const resolved = payment.plan_id
    ? resolvePlanCheckout(payment.plan_id, interval)
    : null;

  if (resolved) {
    if (resolved.plan.isStackableTopUp) {
      // Permanently stack Feel It (+180s) or Auto Trim +120 min (+7200s) onto profiles.bonus_seconds
      const { data: profile } = await admin
        .from("profiles")
        .select("bonus_seconds")
        .eq("id", payment.user_id)
        .maybeSingle();

      const nextBonus =
        Math.max(0, Number(profile?.bonus_seconds ?? 0)) +
        resolved.plan.captionSeconds;

      await admin
        .from("profiles")
        .update({ bonus_seconds: nextBonus, updated_at: nowIso })
        .eq("id", payment.user_id);

      // If Feel It and currently on Free, upgrade display tier to 'feel-it'
      if (resolved.plan.id === "feel-it") {
        const { data: curSub } = await admin
          .from("subscriptions")
          .select("id, plan_id")
          .eq("user_id", payment.user_id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (!curSub) {
          await admin.from("subscriptions").insert({
            user_id: payment.user_id,
            plan_id: "feel-it",
            status: "active",
            billing_interval: "once",
            cancel_at_period_end: true,
            current_period_start: nowIso,
            current_period_end: new Date(
              Date.now() + 3650 * 86400 * 1000
            ).toISOString(),
          });
        } else if (curSub.plan_id === "browser-free") {
          await admin
            .from("subscriptions")
            .update({
              plan_id: "feel-it",
              status: "active",
              billing_interval: "once",
              cancel_at_period_end: true,
              updated_at: nowIso,
            })
            .eq("id", curSub.id);
        }
      }
    } else {
      // Week Pass (7d) or Editor / Editor Pro / Editor MAX (30d or 365d)
      const periodDays = resolved.durationDays ?? 30;
      const periodEndIso = new Date(
        Date.now() + periodDays * 86400 * 1000
      ).toISOString();
      const isNonRenewing =
        resolved.billingInterval === "one_time" ||
        resolved.billingInterval === "weekly" ||
        resolved.billingInterval === "once";

      const { data: existingSub } = await admin
        .from("subscriptions")
        .select("id")
        .eq("user_id", payment.user_id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingSub) {
        await admin
          .from("subscriptions")
          .update({
            plan_id: resolved.plan.id,
            status: "active",
            billing_interval: resolved.billingInterval,
            cancel_at_period_end: isNonRenewing,
            current_period_start: nowIso,
            current_period_end: periodEndIso,
            updated_at: nowIso,
          })
          .eq("id", existingSub.id);
      } else {
        await admin.from("subscriptions").insert({
          user_id: payment.user_id,
          plan_id: resolved.plan.id,
          status: "active",
          billing_interval: resolved.billingInterval,
          cancel_at_period_end: isNonRenewing,
          current_period_start: nowIso,
          current_period_end: periodEndIso,
        });
      }
    }
  }

  // Generate GST-inclusive invoice cleanly if none exists yet for this payment
  const { data: existingInvoice } = await admin
    .from("invoices")
    .select("id")
    .eq("payment_id", payment.id)
    .maybeSingle();

  if (!existingInvoice) {
    const total = payment.amount;
    const subtotal = Math.round(total / 1.18);
    const taxAmount = Math.max(0, total - subtotal);
    const yyyymm = nowIso.slice(0, 7).replace("-", "");
    const invoiceNumber = `KC-INV-${yyyymm}-${String(payment.id).padStart(5, "0")}`;

    await admin.from("invoices").insert({
      user_id: payment.user_id,
      payment_id: payment.id,
      invoice_number: invoiceNumber,
      currency: payment.currency,
      subtotal,
      tax_amount: taxAmount,
      total,
    });
  }

  return { ok: true };
}
