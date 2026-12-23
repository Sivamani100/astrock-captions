"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Landmark, Plus, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import type { BillingSyncDiagnostics } from "@/lib/billing/syncDiagnostics";
import { createClient } from "@/lib/supabase/client";
import type { Json } from "@/lib/supabase/database.types";

type TicketRow = {
  id: number;
  reference_id: string;
  email: string;
  topic: string;
  status: string;
  message: string;
  created_at: string;
};

type FlagRow = {
  key: string;
  enabled: boolean;
  description: string;
};

type JobRow = {
  id: number;
  user_id: string | null;
  audio_seconds: number;
  language_code: string;
  mode: string;
  is_mock: boolean;
  status: string;
  estimated_cost_inr: number;
  created_at: string;
};

type AbuseRow = {
  id: number;
  reference_id: string;
  category: string;
  reporter_email: string;
  status: string;
  details: string;
};

type PaymentAdminRow = {
  id: number;
  user_id: string;
  order_id: string | null;
  plan_id: string | null;
  amount: number;
  currency: string;
  billing_interval: string | null;
  status: string;
  utr: string | null;
  gateway_payment_id: string | null;
  verification_note: string | null;
  metadata?: Json;
  created_at: string;
};

type ReceivingAccountRow = {
  id: string;
  label: string;
  account_holder_name: string;
  bank_name: string;
  account_last4: string | null;
  ifsc_code: string | null;
  upi_id: string;
  payee_display_name: string;
  is_active: boolean;
  created_at: string;
};

export function AdminConsoleClient(props: {
  userCount: number;
  projectCount: number;
  paymentCount: number;
  payments: PaymentAdminRow[];
  receivingAccounts: ReceivingAccountRow[];
  syncDiagnostics: BillingSyncDiagnostics;
  tickets: TicketRow[];
  flags: FlagRow[];
  jobs: JobRow[];
  abuseReports: AbuseRow[];
}) {
  const router = useRouter();
  const [accounts, setAccounts] = useState(props.receivingAccounts);
  const [payments, setPayments] = useState(props.payments);
  const [tickets, setTickets] = useState(props.tickets);
  const [flags, setFlags] = useState(props.flags);
  const [abuseReports, setAbuseReports] = useState(props.abuseReports);
  const [paymentActionNotice, setPaymentActionNotice] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);

  // Add Bank / UPI Form state
  const [label, setLabel] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [payeeDisplayName, setPayeeDisplayName] = useState("");
  const [accountLast4, setAccountLast4] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [makeActive, setMakeActive] = useState(true);
  const [savingBank, setSavingBank] = useState(false);
  const [bankNotice, setBankNotice] = useState<string | null>(null);

  const activeAccount = accounts.find((a) => a.is_active) ?? null;

  const handleAddReceivingAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    setBankNotice(null);
    try {
      const res = await fetch("/api/admin/receiving-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          accountHolderName,
          bankName,
          upiId,
          payeeDisplayName,
          accountLast4,
          ifscCode,
          makeActive,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        account?: ReceivingAccountRow;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.account) {
        setBankNotice(json.error ?? "Failed to save receiving account.");
        return;
      }
      setAccounts((prev) => {
        const cleared = makeActive
          ? prev.map((a) => ({ ...a, is_active: false }))
          : prev;
        return [json.account!, ...cleared];
      });
      setLabel("");
      setAccountHolderName("");
      setBankName("");
      setUpiId("");
      setPayeeDisplayName("");
      setAccountLast4("");
      setIfscCode("");
      setBankNotice(
        `Saved ${json.account.bank_name} (${json.account.upi_id})${json.account.is_active ? " as ACTIVE payout destination" : ""}.`
      );
    } finally {
      setSavingBank(false);
    }
  };

  const handleActivateAccount = async (id: string) => {
    setBankNotice(null);
    const res = await fetch("/api/admin/receiving-accounts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "activate" }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setBankNotice(json.error ?? "Failed to activate account.");
      return;
    }
    setAccounts((prev) =>
      prev.map((a) => ({ ...a, is_active: a.id === id }))
    );
    setBankNotice("Active UPI payout destination updated.");
  };

  const handleDeleteAccount = async (id: string) => {
    setBankNotice(null);
    const res = await fetch(
      `/api/admin/receiving-accounts?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setBankNotice(json.error ?? "Could not delete account.");
      return;
    }
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    setBankNotice("Receiving account removed.");
  };

  const toggleFlag = async (flag: FlagRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("feature_flags")
      .update({ enabled: !flag.enabled })
      .eq("key", flag.key);
    if (!error) {
      setFlags((prev) =>
        prev.map((f) => (f.key === flag.key ? { ...f, enabled: !flag.enabled } : f))
      );
    }
  };

  const verifyPayment = async (
    payment: PaymentAdminRow,
    action: "approve" | "reject"
  ) => {
    const reason =
      action === "reject"
        ? window.prompt("Enter bank rejection reason for audit log:")?.trim()
        : undefined;
    if (action === "reject" && (!reason || reason.length < 3)) return;

    setVerifyingId(payment.id);
    setPaymentActionNotice(null);
    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: payment.id,
          action,
          note: reason,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        status?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setPaymentActionNotice(json.error ?? "Failed to update payment status.");
        return;
      }
      setPayments((prev) =>
        prev.map((row) =>
          row.id === payment.id
            ? {
                ...row,
                status: json.status ?? (action === "approve" ? "paid" : "rejected"),
                verification_note:
                  action === "approve"
                    ? "Verified & activated by admin"
                    : `Rejected: ${reason}`,
              }
            : row
        )
      );
      setPaymentActionNotice(
        `Order ${payment.order_id ?? payment.id} updated to ${(json.status ?? action).toUpperCase()}.`
      );
    } finally {
      setVerifyingId(null);
    }
  };

  const updateTicketStatus = async (id: number, status: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("support_tickets")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    }
  };

  const resolveAbuse = async (id: number, status: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("abuse_reports")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setAbuseReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Profiles</p>
          <p className="heading mt-1 text-[28px]">{props.userCount}</p>
        </div>
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Saved Projects</p>
          <p className="heading mt-1 text-[28px]">{props.projectCount}</p>
        </div>
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Recent Jobs</p>
          <p className="heading mt-1 text-[28px]">{props.jobs.length}</p>
        </div>
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">UPI Orders</p>
          <p className="heading mt-1 text-[28px]">{props.paymentCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/emails"
          className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Inspect 11 Email Templates →
        </Link>
      </div>

      {/* SETTLEMENT BANK & RECEIVING UPI DESTINATION */}
      <section className="space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0568fd]/15 text-[#0568fd]">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="heading text-[20px] text-[var(--color-fg)]">
                Settlement Bank &amp; Receiving UPI Accounts
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--color-fg-muted)]">
                With direct UPI (YouPI-PG), 100% of customer money settles directly into the bank account linked to your active UPI ID below — KapnCut never holds or pools customer funds.
              </p>
            </div>
          </div>
        </div>

        {activeAccount ? (
          <div
            data-testid="active-bank-banner"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-[13.5px]"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold text-[var(--color-fg)]">
                  Active Payout Destination: {activeAccount.payee_display_name} ({activeAccount.bank_name}
                  {activeAccount.account_last4 ? ` · ****${activeAccount.account_last4}` : ""})
                </p>
                <p className="font-mono text-[12.5px] text-emerald-700">
                  UPI VPA: {activeAccount.upi_id}
                  {activeAccount.ifsc_code ? ` · IFSC ${activeAccount.ifsc_code}` : ""}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold uppercase text-white">
              Receiving Payments
            </span>
          </div>
        ) : (
          <div
            data-testid="missing-bank-banner"
            className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-[13.5px] text-[var(--color-fg)]"
          >
            No active receiving UPI account set yet. Add your bank&apos;s UPI ID below so customers checking out on{" "}
            <code className="font-mono">kapncut.vercel.app</code> can scan and pay directly into your account.
          </div>
        )}

        <div className="space-y-3 rounded-2xl border border-[#0568fd]/25 bg-[#dfeaff]/45 p-4 text-[12.5px] text-[#0b0b0b]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">
              Automatic Zero-Click Verification Status ({props.syncDiagnostics.channelLabel})
            </p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                props.syncDiagnostics.autoSyncReady
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {props.syncDiagnostics.autoSyncReady ? "AUTO-SYNC READY" : "MANUAL MODE"}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "SUPABASE_SECRET_KEY", ok: props.syncDiagnostics.hasAdminKey },
              { label: "BANK_ALERT_WEBHOOK_SECRET", ok: props.syncDiagnostics.hasWebhookSecret },
              { label: "GMAIL_IMAP (Works on localhost)", ok: props.syncDiagnostics.hasGmailImap },
              { label: "YOUPI-PG Server", ok: props.syncDiagnostics.hasExternalYoupi },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-[11.5px]"
              >
                <span className="truncate font-mono font-medium">{item.label}</span>
                <span
                  className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    item.ok
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-amber-500/15 text-amber-800"
                  }`}
                >
                  {item.ok ? "SET" : "UNSET"}
                </span>
              </div>
            ))}
          </div>

          <p className="text-black/80">
            For instant Razorpay-style auto-unlock on <code className="font-mono">http://localhost:3000</code>, add{" "}
            <code className="font-mono">SUPABASE_SECRET_KEY</code> +{" "}
            <code className="font-mono">GMAIL_IMAP_USER</code> &amp; <code className="font-mono">GMAIL_IMAP_APP_PASSWORD</code> in{" "}
            <code className="font-mono">.env.local</code> (or enable bank SMS forwarding to{" "}
            <code className="font-mono">POST https://kapncut.vercel.app/api/billing/bank-alert</code> with{" "}
            <code className="font-mono">x-bank-alert-secret</code>). Manual Admin verification below works immediately.
          </p>
        </div>

        <form
          onSubmit={handleAddReceivingAccount}
          className="grid gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg)] p-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
              Account Label *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Primary Business Bank"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              data-testid="bank-label-input"
              className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 text-[13px] text-[var(--color-fg)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
              Account Holder Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Siva / Arkio Labs"
              value={accountHolderName}
              onChange={(e) => setAccountHolderName(e.target.value)}
              data-testid="bank-holder-input"
              className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 text-[13px] text-[var(--color-fg)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
              Bank Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. HDFC Bank / SBI / ICICI"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              data-testid="bank-name-input"
              className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 text-[13px] text-[var(--color-fg)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
              Receiving UPI ID (VPA) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. name@okicici or 9876543210@ybl"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              data-testid="bank-upi-input"
              className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 font-mono text-[13px] text-[var(--color-fg)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
              Payee Name Shown in GPay/PhonePe *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Arkio Labs"
              value={payeeDisplayName}
              onChange={(e) => setPayeeDisplayName(e.target.value)}
              data-testid="bank-payee-input"
              className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 text-[13px] text-[var(--color-fg)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
                Acct Last 4
              </label>
              <input
                type="text"
                maxLength={4}
                placeholder="1234"
                value={accountLast4}
                onChange={(e) => setAccountLast4(e.target.value.replace(/\D/g, ""))}
                className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 font-mono text-[13px] text-[var(--color-fg)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--color-fg-muted)]">
                IFSC (Optional)
              </label>
              <input
                type="text"
                maxLength={11}
                placeholder="HDFC0001234"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                className="mt-1 h-10 w-full rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 font-mono text-[13px] text-[var(--color-fg)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2 lg:col-span-3">
            <label className="inline-flex items-center gap-2 text-[13px] text-[var(--color-fg)]">
              <input
                type="checkbox"
                checked={makeActive}
                onChange={(e) => setMakeActive(e.target.checked)}
                className="h-4 w-4 accent-[#0568fd]"
              />
              Set as Active Receiving UPI Account right now
            </label>
            <button
              type="submit"
              disabled={savingBank}
              data-testid="save-bank-button"
              className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 text-[13.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {savingBank ? "Saving..." : "Add Receiving Bank / UPI"}
            </button>
          </div>
        </form>

        {bankNotice && (
          <p className="rounded-xl border border-[#0568fd]/30 bg-[#dfeaff] p-3 text-[13px] text-[#0568fd]">
            {bankNotice}
          </p>
        )}

        {accounts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-fg-subtle)]">
                  <th className="py-2 pr-3">Label &amp; Bank</th>
                  <th className="py-2 pr-3">Holder &amp; Payee</th>
                  <th className="py-2 pr-3">UPI VPA</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-[var(--color-fg)]">{acc.label}</div>
                      <div className="text-[11.5px] opacity-75">
                        {acc.bank_name}
                        {acc.account_last4 ? ` · ****${acc.account_last4}` : ""}
                        {acc.ifsc_code ? ` · ${acc.ifsc_code}` : ""}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div>{acc.account_holder_name}</div>
                      <div className="text-[11.5px] opacity-75">Payee: {acc.payee_display_name}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[12.5px] font-semibold text-[#0568fd]">
                      {acc.upi_id}
                    </td>
                    <td className="py-2.5 pr-3">
                      {acc.is_active ? (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-600">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="rounded-full bg-[var(--color-bg-overlay)] px-2.5 py-0.5 text-[11px] uppercase">
                          STANDBY
                        </span>
                      )}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        {!acc.is_active && (
                          <button
                            type="button"
                            onClick={() => void handleActivateAccount(acc.id)}
                            className="rounded-lg border border-[var(--color-line-strong)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteAccount(acc.id)}
                          aria-label={`Remove ${acc.label}`}
                          className="inline-flex items-center rounded-lg border border-red-500/35 p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* YOUPI-PG UPI PAYMENTS & UTR VERIFICATION QUEUE */}
      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              YouPI-PG UPI Payments &amp; UTR Queue
            </h2>
            <p className="text-[13px] text-[var(--color-fg-muted)]">
              Match incoming customer 12-digit UTRs against the destination receiving bank account below before activating plans.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[12.5px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Queue
          </button>
        </div>

        {paymentActionNotice && (
          <p className="rounded-xl border border-[#0568fd]/30 bg-[#dfeaff] p-3 text-[13px] text-[#0568fd]">
            {paymentActionNotice}
          </p>
        )}

        {payments.length === 0 ? (
          <p className="text-[14px] text-[var(--color-fg-muted)]">
            No UPI orders recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-fg-subtle)]">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Plan / Destination UPI</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">UTR</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Bank Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {payments.map((pay) => {
                  const canDecide = !["paid", "captured", "refunded", "rejected"].includes(
                    pay.status
                  );
                  const meta =
                    pay.metadata && typeof pay.metadata === "object" && !Array.isArray(pay.metadata)
                      ? (pay.metadata as Record<string, unknown>)
                      : {};
                  const destUpi =
                    typeof meta.receivingUpiId === "string"
                      ? meta.receivingUpiId
                      : null;

                  return (
                    <tr key={pay.id}>
                      <td className="py-2.5 pr-3 font-mono text-[12px] text-[var(--color-fg)]">
                        <div>{pay.order_id ?? `#${pay.id}`}</div>
                        {pay.gateway_payment_id && (
                          <div className="text-[10.5px] opacity-60">
                            {pay.gateway_payment_id.slice(0, 18)}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div>
                          <span className="font-medium text-[var(--color-fg)]">
                            {pay.plan_id ?? "-"}
                          </span>{" "}
                          <span className="text-[11px] opacity-70">
                            ({pay.billing_interval ?? "once"})
                          </span>
                        </div>
                        {destUpi && (
                          <div className="font-mono text-[11px] text-[#0568fd]">
                            To: {destUpi}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[var(--color-fg)]">
                        ₹{(pay.amount / 100).toFixed(2)}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[12px]">
                        {pay.utr ?? "—"}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            pay.status === "paid" || pay.status === "captured"
                              ? "bg-emerald-500/15 text-emerald-600"
                              : pay.status === "observed" || pay.status === "manual_review"
                                ? "bg-amber-500/15 text-amber-600"
                                : pay.status === "rejected" || pay.status === "failed"
                                  ? "bg-red-500/15 text-red-500"
                                  : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
                          }`}
                        >
                          {pay.status}
                        </span>
                        {pay.verification_note && (
                          <p className="mt-1 max-w-[220px] truncate text-[11px] opacity-70">
                            {pay.verification_note}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5">
                        {canDecide ? (
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              disabled={verifyingId === pay.id}
                              onClick={() => void verifyPayment(pay, "approve")}
                              data-testid={`admin-approve-payment-${pay.id}`}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
                            >
                              Verify &amp; Activate
                            </button>
                            <button
                              type="button"
                              disabled={verifyingId === pay.id}
                              onClick={() => void verifyPayment(pay, "reject")}
                              data-testid={`admin-reject-payment-${pay.id}`}
                              className="rounded-lg border border-red-500/40 px-2.5 py-1 text-[11.5px] font-semibold text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] opacity-60">Finalized</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">Feature Flags</h2>
        <div className="divide-y divide-[var(--color-line)]">
          {flags.map((flag) => (
            <div key={flag.key} className="flex flex-wrap items-center justify-between gap-4 py-3 text-[14px]">
              <div>
                <p className="font-mono font-semibold text-[var(--color-fg)]">{flag.key}</p>
                <p className="text-[13px] text-[var(--color-fg-muted)]">{flag.description}</p>
              </div>
              <button
                type="button"
                onClick={() => void toggleFlag(flag)}
                className={`rounded-full px-3.5 py-1 text-[12px] font-semibold ${
                  flag.enabled ? "bg-emerald-500/15 text-emerald-600" : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
                }`}
              >
                {flag.enabled ? "ENABLED" : "DISABLED"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">Support Inbox</h2>
        {tickets.length === 0 ? (
          <p className="text-[14px] text-[var(--color-fg-muted)]">No open tickets.</p>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-[14px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[var(--color-accent)]">
                    {t.reference_id} · {t.topic}
                  </span>
                  <select
                    value={t.status}
                    onChange={(e) => void updateTicketStatus(t.id, e.target.value)}
                    className="rounded border border-[var(--color-line-strong)] bg-[var(--color-card)] px-2 py-1 text-[12px]"
                  >
                    <option value="open">open</option>
                    <option value="in_progress">in_progress</option>
                    <option value="resolved">resolved</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
                <p className="mt-1 text-[var(--color-fg-muted)]">From: {t.email}</p>
                <p className="mt-1 text-[var(--color-fg)]">{t.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">Abuse &amp; Takedown Reports</h2>
        {abuseReports.length === 0 ? (
          <p className="text-[14px] text-[var(--color-fg-muted)]">No reports filed.</p>
        ) : (
          <div className="space-y-3">
            {abuseReports.map((r) => (
              <div key={r.id} className="rounded-[14px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold">{r.reference_id} ({r.category})</span>
                  <button
                    type="button"
                    onClick={() => void resolveAbuse(r.id, r.status === "resolved" ? "open" : "resolved")}
                    className="rounded border border-[var(--color-line-strong)] px-2 py-1 text-[12px]"
                  >
                    {r.status}
                  </button>
                </div>
                <p className="mt-1 text-[var(--color-fg-muted)]">{r.reporter_email}</p>
                <p className="mt-1 text-[var(--color-fg)]">{r.details}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
