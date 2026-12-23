"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

export function DirectUpiPayClient(props: {
  orderId: string;
  planName: string;
  amountFormatted: string;
  upiId: string;
  payeeName: string;
  bankName: string;
  upiUri: string;
  qrSvgMarkup: string;
}) {
  const router = useRouter();
  const [utr, setUtr] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(props.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard permission blocks
    }
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/submit-utr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: props.orderId, utr: utr.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Could not verify UTR submission.");
        return;
      }
      router.push(`/app/billing/success?orderId=${encodeURIComponent(props.orderId)}`);
    } catch {
      setError("Network error submitting UTR. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      {/* Left: Direct UPI QR & Mobile Deep Link */}
      <section className="space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-line)] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
              Direct Bank Settlement · Order {props.orderId}
            </p>
            <h2 className="heading mt-1 text-[22px] text-[var(--color-fg)]">
              {props.planName} — ₹{props.amountFormatted}
            </h2>
          </div>
          <span className="rounded-full bg-[#dfeaff] px-3 py-1 font-mono text-[11px] font-semibold text-[#0568fd]">
            0% Gateway Fee
          </span>
        </div>

        <div className="flex flex-col items-center gap-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-bg)] p-5 text-center">
          <div
            aria-label={`UPI QR code to pay INR ${props.amountFormatted} to ${props.payeeName}`}
            className="h-[220px] w-[220px] overflow-hidden rounded-2xl border border-black/10 bg-white p-2 shadow-sm"
            dangerouslySetInnerHTML={{ __html: props.qrSvgMarkup }}
          />
          <p className="max-w-xs text-[13px] text-[var(--color-fg-muted)]">
            Scan with <strong className="text-[var(--color-fg)]">GPay, PhonePe, Paytm, BHIM</strong> or any UPI app to pay exact{" "}
            <strong className="text-[var(--color-fg)]">₹{props.amountFormatted}</strong>.
          </p>

          <a
            href={props.upiUri}
            className="inline-flex items-center gap-2 rounded-[12px] bg-[#0568fd] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:opacity-90"
          >
            <Smartphone className="h-4 w-4" />
            Open UPI App on Mobile
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px]">
          <p className="font-semibold text-[var(--color-fg)]">
            Receiving Bank Account Details
          </p>
          <p className="mt-1 text-[var(--color-fg-muted)]">
            Payee: <strong className="text-[var(--color-fg)]">{props.payeeName}</strong> ({props.bankName})
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-3 py-2">
            <span className="font-mono text-[13px] font-semibold text-[#0568fd]">
              {props.upiId}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyUpi()}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-line-strong)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy UPI ID
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Right: Customer UTR Verification Form */}
      <section className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-[#0568fd]" />
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              Step 2: Enter UPI UTR Reference
            </h2>
          </div>

          <p className="text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
            After paying ₹{props.amountFormatted} in your UPI app, copy the{" "}
            <strong className="text-[var(--color-fg)]">12-digit UPI Transaction ID / UTR</strong>{" "}
            (shown inside GPay/PhonePe/Paytm payment receipt) and paste it below. Our admin matches your UTR against the receiving bank credit and activates your plan.
          </p>

          <form onSubmit={handleSubmitUtr} className="space-y-4 pt-2">
            <div>
              <label
                htmlFor="upi-utr-input"
                className="block text-[13px] font-medium text-[var(--color-fg)]"
              >
                12-Digit UPI UTR / Bank Reference Number
              </label>
              <input
                id="upi-utr-input"
                data-testid="direct-upi-utr-input"
                type="text"
                required
                minLength={8}
                maxLength={24}
                placeholder="e.g. 435812345678"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 font-mono text-[14px] text-[var(--color-fg)] focus:border-[#0568fd] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" data-testid="utr-submit-error" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-[13px] text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-testid="submit-utr-button"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-[#0568fd] px-5 text-[14.5px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting UTR...
                </>
              ) : (
                "I Have Paid — Submit UTR"
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 border-t border-[var(--color-line)] pt-4 text-[12.5px] text-[var(--color-fg-subtle)]">
          Need help or entered the wrong amount?{" "}
          <Link href="/app/billing" className="text-[var(--color-accent)] underline">
            Back to Billing
          </Link>{" "}
          or open a ticket in{" "}
          <Link href="/app/support" className="text-[var(--color-accent)] underline">
            Support
          </Link>
          .
        </div>
      </section>
    </div>
  );
}
