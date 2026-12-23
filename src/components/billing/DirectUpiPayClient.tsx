"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type LiveStatus =
  | "pending"
  | "created"
  | "observed"
  | "manual_review"
  | "paid"
  | "captured"
  | "failed"
  | "expired"
  | "cancelled"
  | "rejected";

export function DirectUpiPayClient(props: {
  orderId: string;
  planName: string;
  amountFormatted: string;
  upiId: string;
  payeeName: string;
  bankName: string;
  upiUri: string;
  qrDataUrl: string;
  initialStatus: string;
  expiresAtIso: string;
  autoSyncReady?: boolean;
  syncChannelLabel?: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<LiveStatus>(
    (props.initialStatus as LiveStatus) || "pending"
  );
  const [autoSyncReady, setAutoSyncReady] = useState<boolean>(
    Boolean(props.autoSyncReady)
  );
  const [syncChannelLabel, setSyncChannelLabel] = useState<string>(
    props.syncChannelLabel ?? "Manual Verification"
  );
  const [utrFound, setUtrFound] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(
      0,
      Math.floor((new Date(props.expiresAtIso).getTime() - Date.now()) / 1000)
    )
  );
  const [optionalUtr, setOptionalUtr] = useState("");
  const [submittingOptional, setSubmittingOptional] = useState(false);
  const [optionalMsg, setOptionalMsg] = useState<string | null>(null);
  const redirectedRef = useRef(false);

  const isPaid = status === "paid" || status === "captured";
  const isTerminalFailure =
    status === "expired" ||
    status === "failed" ||
    status === "cancelled" ||
    status === "rejected";

  // Authoritative 1-second countdown timer
  useEffect(() => {
    if (isPaid || isTerminalFailure) return;
    const t = setInterval(() => {
      const left = Math.max(
        0,
        Math.floor((new Date(props.expiresAtIso).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(left);
    }, 1000);
    return () => clearInterval(t);
  }, [props.expiresAtIso, isPaid, isTerminalFailure]);

  // Real-time Razorpay-style payment polling every 2.5 seconds
  useEffect(() => {
    if (isPaid || isTerminalFailure) return;
    let cancelled = false;

    const poll = async () => {
      try {
        const res = await fetch(
          `/api/billing/status?orderId=${encodeURIComponent(props.orderId)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as {
          payment?: { status?: string; utr?: string | null };
          syncStatus?: { autoSyncReady?: boolean; channelLabel?: string };
        };
        const nextStatus = (json.payment?.status ?? "pending") as LiveStatus;
        if (cancelled) return;
        setStatus(nextStatus);
        if (typeof json.syncStatus?.autoSyncReady === "boolean") {
          setAutoSyncReady(json.syncStatus.autoSyncReady);
        }
        if (json.syncStatus?.channelLabel) {
          setSyncChannelLabel(json.syncStatus.channelLabel);
        }
        if (json.payment?.utr) setUtrFound(json.payment.utr);

        if (
          (nextStatus === "paid" || nextStatus === "captured") &&
          !redirectedRef.current
        ) {
          redirectedRef.current = true;
          setTimeout(() => {
            router.push("/app");
          }, 1600);
        }
      } catch {
        // retry on next interval
      }
    };

    void poll();
    const id = setInterval(() => {
      void poll();
    }, 2500);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [props.orderId, isPaid, isTerminalFailure, router]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(props.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleOptionalRefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingOptional(true);
    setOptionalMsg(null);
    try {
      const res = await fetch("/api/billing/submit-utr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: props.orderId, utr: optionalUtr.trim() }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setOptionalMsg(json.error ?? "Could not record transaction reference.");
      } else {
        setStatus("manual_review");
        setUtrFound(optionalUtr.trim().toUpperCase());
        setOptionalMsg("Reference recorded for instant reconciliation.");
      }
    } catch {
      setOptionalMsg("Network error.");
    } finally {
      setSubmittingOptional(false);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-[680px]">
      <div className="overflow-hidden rounded-[28px] border border-[var(--color-line)] bg-[var(--color-card)] shadow-lg">
        {/* Top Checkout Header (Razorpay-style clean summary strip) */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0568fd] px-6 py-5 text-white">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/80">
              KapnCut Verified UPI · {props.orderId}
            </p>
            <h2 className="heading mt-0.5 text-[24px] leading-tight">
              {props.planName} · ₹{props.amountFormatted}
            </h2>
          </div>

          {!isPaid && !isTerminalFailure && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3.5 py-1.5 font-mono text-[13px] font-semibold backdrop-blur">
              <Clock className="h-3.5 w-3.5" />
              {mins}:{secs}
            </div>
          )}
        </div>

        {/* Dynamic Live Body */}
        <div className="space-y-6 p-6 sm:p-8">
          {isPaid ? (
            <div
              data-testid="payment-verified-banner"
              className="flex flex-col items-center gap-4 rounded-[22px] border border-emerald-500/40 bg-emerald-500/10 p-7 text-center"
            >
              <CheckCircle2 className="h-14 w-14 text-emerald-500" />
              <div>
                <h3 className="heading text-[24px] text-[var(--color-fg)]">
                  Payment Received &amp; Plan Unlocked
                </h3>
                <p className="mt-1 text-[14.5px] text-[var(--color-fg-muted)]">
                  ₹{props.amountFormatted} credited to {props.payeeName}
                  {utrFound ? ` (Ref ${utrFound})` : ""}. Your account quota is active now.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link
                  href="/app"
                  className="rounded-[12px] bg-[#0568fd] px-5 py-2.5 text-[14px] font-semibold text-white hover:opacity-90"
                >
                  Open App Studio →
                </Link>
                <Link
                  href="/app/billing/invoices"
                  className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)]"
                >
                  View GST Invoice
                </Link>
              </div>
            </div>
          ) : isTerminalFailure ? (
            <div
              data-testid="payment-failed-banner"
              className="flex flex-col items-center gap-4 rounded-[22px] border border-red-500/40 bg-red-500/10 p-7 text-center"
            >
              <AlertCircle className="h-12 w-12 text-red-500" />
              <div>
                <h3 className="heading text-[22px] text-[var(--color-fg)]">
                  Payment Not Received ({status.toUpperCase()})
                </h3>
                <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
                  No bank confirmation arrived before checkout ended, so no paid access was granted. If your UPI app debited funds, keep your reference and contact support or retry below.
                </p>
              </div>
              <Link
                href="/pricing"
                className="rounded-[12px] bg-[#0568fd] px-5 py-2.5 text-[14px] font-semibold text-white"
              >
                Try Checkout Again
              </Link>
            </div>
          ) : (
            <>
              {/* Honest Live Listener / Manual Verification Status Pill */}
              <div
                data-testid="live-payment-status-bar"
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-[13.5px] text-[#0b0b0b] ${
                  autoSyncReady || status === "observed"
                    ? "border-[#0568fd]/30 bg-[#dfeaff]/65"
                    : "border-amber-500/35 bg-amber-500/12"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Loader2
                    className={`h-4 w-4 shrink-0 animate-spin ${
                      autoSyncReady || status === "observed"
                        ? "text-[#0568fd]"
                        : "text-amber-600"
                    }`}
                  />
                  <span className="font-medium">
                    {status === "observed"
                      ? "Bank credit alert detected — activating your account now..."
                      : status === "manual_review"
                        ? `UPI Ref ${utrFound ? `(${utrFound})` : ""} recorded — confirming bank receipt automatically as soon as verified.`
                        : autoSyncReady
                          ? `Waiting for payment via ${syncChannelLabel}... Access unlocks automatically as soon as money clears.`
                          : `Pay ₹${props.amountFormatted} via QR below, then enter your 12-digit UPI Ref / UTR so our team or observer can unlock access (checking status every 2.5 s).`}
                  </span>
                </div>
                <span
                  className={`hidden shrink-0 font-mono text-[11px] font-semibold sm:inline ${
                    autoSyncReady || status === "observed"
                      ? "text-[#0568fd]"
                      : "text-amber-700"
                  }`}
                >
                  {autoSyncReady ? "LIVE SYNC" : status === "manual_review" ? "VERIFYING" : "UTR REQUIRED"}
                </span>
              </div>

              {/* QR + Mobile Deep Link Box */}
              <div className="flex flex-col items-center gap-4 rounded-[22px] border border-[var(--color-line)] bg-[var(--color-bg)] p-6 text-center">
                <div
                  aria-label={`UPI QR code to pay INR ${props.amountFormatted} to ${props.payeeName}`}
                  className="inline-block rounded-2xl border border-black/10 bg-white p-2 shadow-sm"
                >
                  <img
                    src={props.qrDataUrl}
                    alt={`Scan UPI QR to pay ₹${props.amountFormatted} to ${props.payeeName} (${props.upiId})`}
                    width={240}
                    height={240}
                    className="block h-[232px] w-[232px] rounded-xl bg-white object-contain"
                  />
                </div>

                <p className="max-w-sm text-[13.5px] text-[var(--color-fg-muted)]">
                  Scan QR with <strong className="text-[var(--color-fg)]">GPay, PhonePe, Paytm, or BHIM</strong> to pay{" "}
                  <strong className="text-[var(--color-fg)]">₹{props.amountFormatted}</strong> directly into{" "}
                  <strong className="text-[var(--color-fg)]">{props.payeeName}</strong> ({props.bankName}).
                </p>

                <div className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
                  <a
                    href={props.upiUri}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#0568fd] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:opacity-90"
                  >
                    <Smartphone className="h-4 w-4" />
                    Pay via UPI App
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyUpi()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3.5 py-2.5 text-[12.5px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {props.upiId}
                      </>
                    )}
                  </button>
                  <a
                    href={props.qrDataUrl}
                    download={`kapncut-${props.orderId}.png`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 py-2.5 text-[12.5px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
                    title="Save QR to scan from UPI gallery on phone"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save QR
                  </a>
                </div>
              </div>

              {/* Trust Strip */}
              <div className="flex items-center justify-between gap-3 text-[12px] text-[var(--color-fg-subtle)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Direct NPCI UPI · Access grants only after confirmed bank receipt
                </span>
                <Link href="/pricing" className="underline hover:text-[var(--color-fg)]">
                  Cancel
                </Link>
              </div>

              {/* Expanded directly when auto-sync is offline; collapsed when live bank webhook/IMAP listener is active */}
              {autoSyncReady ? (
                <details className="rounded-xl border border-[var(--color-line)] bg-[var(--color-bg)] px-4 py-2.5 text-[12.5px] text-[var(--color-fg-muted)]">
                  <summary className="cursor-pointer font-medium hover:text-[var(--color-fg)]">
                    Already paid and status hasn&apos;t updated after 1 minute?
                  </summary>
                  <form onSubmit={handleOptionalRefSubmit} className="mt-3 flex flex-wrap gap-2">
                    <input
                      type="text"
                      required
                      minLength={8}
                      maxLength={24}
                      placeholder="Optional 12-digit UPI Ref / UTR"
                      value={optionalUtr}
                      onChange={(e) => setOptionalUtr(e.target.value)}
                      data-testid="direct-upi-utr-input"
                      className="h-9 min-w-[200px] flex-1 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 font-mono text-xs text-[var(--color-fg)]"
                    />
                    <button
                      type="submit"
                      disabled={submittingOptional}
                      data-testid="submit-utr-button"
                      className="h-9 rounded-lg bg-[var(--color-fg)] px-3.5 text-xs font-semibold text-[var(--color-bg)] disabled:opacity-50"
                    >
                      {submittingOptional ? "Checking..." : "Attach Reference"}
                    </button>
                    {optionalMsg && (
                      <p className="w-full text-[11.5px] text-[#0568fd]">{optionalMsg}</p>
                    )}
                  </form>
                </details>
              ) : (
                <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[12.5px] text-[var(--color-fg-muted)]">
                  <p className="font-semibold text-[var(--color-fg)]">
                    Step 2 · Confirm ₹{props.amountFormatted} Payment with UPI Reference (UTR)
                  </p>
                  <p className="mt-0.5 text-[12px]">
                    After paying in GPay, PhonePe, or Paytm, copy the 12-digit UPI Transaction ID / UTR below. Admin can verify &amp; unlock right from <code className="font-mono">/admin</code>, and this screen will switch automatically.
                  </p>
                  <form onSubmit={handleOptionalRefSubmit} className="mt-3 flex flex-wrap gap-2">
                    <input
                      type="text"
                      required
                      minLength={8}
                      maxLength={24}
                      placeholder="Enter 12-digit UPI Ref / UTR (e.g. 635812345678)"
                      value={optionalUtr}
                      onChange={(e) => setOptionalUtr(e.target.value)}
                      data-testid="direct-upi-utr-input"
                      className="h-10 min-w-[200px] flex-1 rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 font-mono text-xs text-[var(--color-fg)]"
                    />
                    <button
                      type="submit"
                      disabled={submittingOptional}
                      data-testid="submit-utr-button"
                      className="h-10 rounded-xl bg-[#0568fd] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                    >
                      {submittingOptional ? "Submitting..." : "I Paid — Submit UTR"}
                    </button>
                    {optionalMsg && (
                      <p className="w-full text-[11.5px] text-[#0568fd]">{optionalMsg}</p>
                    )}
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
