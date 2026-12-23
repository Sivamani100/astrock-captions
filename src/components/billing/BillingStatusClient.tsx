"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock, RefreshCw } from "lucide-react";

type OrderPaymentState = {
  id: number;
  order_id: string | null;
  plan_id: string | null;
  amount: number;
  currency: string;
  status: string;
  utr: string | null;
  gateway_payment_id: string | null;
  verification_note: string | null;
};

export function BillingStatusClient({ orderId }: { orderId?: string | null }) {
  const [payment, setPayment] = useState<OrderPaymentState | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState<string | null>(null);

  const checkStatus = async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/billing/status?orderId=${encodeURIComponent(orderId)}`,
        { cache: "no-store" }
      );
      const json = (await res.json()) as {
        ok?: boolean;
        payment?: OrderPaymentState;
        error?: string;
      };
      if (!res.ok || !json.payment) {
        setError(json.error ?? "Order not found.");
      } else {
        setPayment(json.payment);
      }
    } catch {
      setError("Network error checking payment confirmation.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!orderId) return;
    void checkStatus();
  }, [orderId]);

  if (!orderId) {
    return (
      <div className="max-w-lg space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <Clock className="h-8 w-8 text-[#0568fd]" />
        <p className="text-[15px] text-[var(--color-fg-muted)]">
          Open your billing dashboard to inspect active subscriptions, recent UPI transactions, and GST invoices.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/app/billing" className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white">
            Open Billing
          </Link>
          <Link href="/app" className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]">
            Open App
          </Link>
        </div>
      </div>
    );
  }

  const st = payment?.status ?? "pending";
  const isPaid = st === "paid" || st === "captured";
  const isFailed = st === "failed" || st === "expired" || st === "cancelled" || st === "rejected";

  return (
    <div
      className={`max-w-xl space-y-5 rounded-[24px] border p-6 sm:p-8 bg-[var(--color-card)] ${
        isPaid
          ? "border-emerald-500/45"
          : isFailed
            ? "border-red-500/45"
            : "border-amber-500/40"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {isPaid ? (
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          ) : isFailed ? (
            <AlertCircle className="h-8 w-8 text-red-500" />
          ) : (
            <Clock className="h-8 w-8 text-amber-500" />
          )}
          <div>
            <p className="font-mono text-[12px] text-[var(--color-fg-subtle)]">
              ORDER {orderId}
            </p>
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              {isPaid
                ? "Payment Verified & Plan Active"
                : st === "manual_review"
                  ? "UTR Submitted — Awaiting Admin Verification"
                  : st === "observed"
                    ? "Bank Alert Observed — Confirming Settlement"
                    : isFailed
                      ? `Order ${st.toUpperCase()}`
                      : "Checking YouPI-PG UPI Status..."}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void checkStatus()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-line-strong)] px-3 py-1.5 text-xs font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}

      {payment && (
        <dl className="grid gap-2 rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="text-[var(--color-fg-subtle)]">Plan</dt>
            <dd className="font-mono font-semibold text-[var(--color-fg)]">
              {payment.plan_id ?? "custom"}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-fg-subtle)]">Amount</dt>
            <dd className="font-mono font-semibold text-[var(--color-fg)]">
              {payment.currency} {(payment.amount / 100).toFixed(2)}
            </dd>
          </div>
          {payment.utr && (
            <div>
              <dt className="text-[var(--color-fg-subtle)]">UPI UTR</dt>
              <dd className="font-mono text-[var(--color-fg)]">{payment.utr}</dd>
            </div>
          )}
          <div>
            <dt className="text-[var(--color-fg-subtle)]">Verification Note</dt>
            <dd className="text-[var(--color-fg-muted)]">
              {payment.verification_note ?? "Awaiting bank confirmation webhook"}
            </dd>
          </div>
        </dl>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/app"
          className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white"
        >
          Open App Studio
        </Link>
        <Link
          href="/app/billing/invoices"
          className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]"
        >
          View Invoices
        </Link>
        <Link
          href="/app/billing"
          className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]"
        >
          All Payments
        </Link>
      </div>
    </div>
  );
}
