import type { Metadata } from "next";
import Link from "next/link";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { YoupiCheckoutButton } from "@/components/pricing/YoupiCheckoutButton";
import { BILLING_NOTES, PLAN_TIERS, TOPUP_PACK } from "@/config/plans";
import { SITE_CONFIG } from "@/config/site";
import { getEffectiveAccountQuota } from "@/lib/billing/fulfill";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import { isYoupiConfigured } from "@/lib/youpi";

export const metadata: Metadata = {
  title: `Billing & Plans | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default async function BillingPreviewPage() {
  const claims = await getVerifiedUserClaims();
  const youpiReady = isYoupiConfigured();
  let hasActiveReceivingUpi = false;
  let activeUpiBankLabel: string | null = null;
  let quota: Awaited<ReturnType<typeof getEffectiveAccountQuota>> | null = null;
  let recentPayments: Array<{
    id: number;
    order_id: string | null;
    plan_id: string | null;
    amount: number;
    currency: string;
    status: string;
    utr: string | null;
    created_at: string;
  }> = [];

  if (claims?.sub) {
    try {
      const supabase = await createClient();
      const [q, pays, upiRes] = await Promise.all([
        getEffectiveAccountQuota(supabase, claims.sub),
        supabase
          .from("payments")
          .select("id, order_id, plan_id, amount, currency, status, utr, created_at")
          .eq("user_id", claims.sub)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase.rpc("get_active_receiving_upi"),
      ]);
      quota = q;
      recentPayments = pays.data ?? [];
      if (Array.isArray(upiRes.data) && upiRes.data.length > 0) {
        hasActiveReceivingUpi = true;
        activeUpiBankLabel = `${upiRes.data[0]!.payee_display_name} (${upiRes.data[0]!.bank_name})`;
      }
    } catch {
      quota = null;
    }
  }

  return (
    <AppWorkspaceShell
      eyebrow="Workspace Billing"
      title="Plans & Direct UPI Checkout (YouPI-PG)"
      description="Manage your active plan, top up stackable minutes, and review UPI transaction history."
      activeTab="billing"
    >
      <div className="space-y-6">
        {quota && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5 text-[14px]">
            <div className="space-y-1">
              <div>
                <strong className="text-[var(--color-fg)]">Active Plan:</strong>{" "}
                <span className="font-mono font-semibold text-[#0568fd]">
                  {quota.planName}
                </span>{" "}
                <span className="text-[var(--color-fg-muted)]">
                  ({quota.planStatus})
                </span>
              </div>
              <p className="text-[13px] text-[var(--color-fg-muted)]">
                Remaining quota:{" "}
                <strong className="text-[var(--color-fg)]">
                  {(quota.remainingSeconds / 60).toFixed(1)} min
                </strong>{" "}
                ({quota.limitSeconds}s plan + {quota.bonusSeconds}s bonus − {quota.usedSeconds}s used)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/app/billing/invoices"
                className="rounded-[10px] border border-[var(--color-line-strong)] px-3 py-1.5 font-medium text-[var(--color-fg)]"
              >
                Invoices
              </Link>
              <Link
                href="/app/billing/cancel"
                className="rounded-[10px] border border-[var(--color-line-strong)] px-3 py-1.5 font-medium text-[var(--color-fg)]"
              >
                Cancel Auto-Renew
              </Link>
            </div>
          </div>
        )}

        {youpiReady ? (
          <div className="rounded-[24px] border border-emerald-500/35 bg-emerald-500/10 p-5 text-[14px]">
            <p className="font-semibold text-[var(--color-fg)]">
              External YouPI-PG UPI Gateway Connected
            </p>
            <p className="mt-1 text-[var(--color-fg-muted)]">
              Payments settle directly via your configured YouPI-PG instance with signed webhooks.
            </p>
          </div>
        ) : hasActiveReceivingUpi ? (
          <div className="rounded-[24px] border border-emerald-500/35 bg-emerald-500/10 p-5 text-[14px]">
            <p className="font-semibold text-[var(--color-fg)]">
              Direct UPI Settlement Ready · Payee: {activeUpiBankLabel}
            </p>
            <p className="mt-1 text-[var(--color-fg-muted)]">
              Clicking any plan opens an instant UPI QR + 12-digit UTR verification page settling straight to KapnCut&apos;s verified bank account.
            </p>
          </div>
        ) : (
          <div className="rounded-[24px] border border-amber-500/35 bg-amber-500/10 p-6 text-[14px]">
            <p className="font-semibold text-[var(--color-fg)]">
              Receiving UPI Account Needed in Admin Console
            </p>
            <p className="mt-1 text-[var(--color-fg-muted)]">
              Add an active settlement UPI ID inside <code className="font-mono">/admin</code> (or set{" "}
              <code className="font-mono">YOUPI_API_URL</code> + keys in Vercel env) to enable live UPI checkout.
            </p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PLAN_TIERS.filter((p) => p.id !== "browser-free").map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-[20px] border p-5 ${
                quota?.planId === plan.id
                  ? "border-2 border-[#0568fd] bg-[var(--color-card)]"
                  : "border-[var(--color-line)] bg-[var(--color-card)]"
              }`}
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
                  {quota?.planId === plan.id ? "Current Plan" : plan.badge}
                </p>
                <h2 className="heading mt-1.5 text-[20px] text-[var(--color-fg)]">
                  {plan.name}
                </h2>
                <p className="heading mt-2 text-[26px] text-[var(--color-fg)]">
                  {plan.monthlyPriceInr}{" "}
                  <span className="text-[13px] font-normal text-[var(--color-fg-subtle)]">
                    {plan.priceSuffixMonthly}
                  </span>
                </p>
                <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
                  {plan.minutesRule}
                </p>
              </div>

              <div className="mt-4">
                <YoupiCheckoutButton
                  planId={plan.id}
                  interval={
                    plan.id === "feel-it"
                      ? "once"
                      : plan.id === "week-pass"
                        ? "weekly"
                        : "monthly"
                  }
                  label={plan.group === "recurring" ? `Pay ${plan.monthlyPriceInr}/mo via UPI` : plan.ctaLabel}
                  className="h-10 rounded-[12px] bg-[#0568fd] px-3 text-[13px] font-semibold text-white hover:opacity-90"
                />
              </div>
            </div>
          ))}

          {/* Top-up pack card */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
                Stackable Pack
              </p>
              <h2 className="heading mt-1.5 text-[20px] text-[var(--color-fg)]">
                {TOPUP_PACK.name}
              </h2>
              <p className="heading mt-2 text-[26px] text-[var(--color-fg)]">
                {TOPUP_PACK.monthlyPriceInr}{" "}
                <span className="text-[13px] font-normal text-[var(--color-fg-subtle)]">
                  once
                </span>
              </p>
              <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
                {TOPUP_PACK.minutesRule}
              </p>
            </div>
            <div className="mt-4">
              <YoupiCheckoutButton
                planId={TOPUP_PACK.id}
                interval="once"
                label={TOPUP_PACK.ctaLabel}
                className="h-10 rounded-[12px] bg-[#0b0b0b] px-3 text-[13px] font-semibold text-white hover:opacity-90"
              />
            </div>
          </div>
        </div>

        {recentPayments.length > 0 && (
          <section className="overflow-x-auto rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
            <h3 className="heading mb-3 text-[18px] text-[var(--color-fg)]">
              Recent YouPI-PG UPI Orders
            </h3>
            <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-fg-subtle)]">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">UTR</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {recentPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 font-mono text-[12px] text-[var(--color-fg)]">
                      {p.order_id ?? `#${p.id}`}
                    </td>
                    <td className="py-2 pr-3">{p.plan_id ?? "-"}</td>
                    <td className="py-2 pr-3 font-mono">
                      ₹{(p.amount / 100).toFixed(2)}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[12px]">{p.utr ?? "—"}</td>
                    <td className="py-2 pr-3 uppercase font-semibold">{p.status}</td>
                    <td className="py-2">
                      {p.order_id ? (
                        <Link
                          href={`/app/billing/success?orderId=${encodeURIComponent(p.order_id)}`}
                          className="text-[var(--color-accent)] underline"
                        >
                          Status →
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[14px] text-[var(--color-fg-muted)]">
          <p>{BILLING_NOTES.gateway}</p>
          <p className="mt-2">{BILLING_NOTES.taxes}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/app" className="rounded-[12px] bg-[#0568fd] px-4 py-2 font-medium text-white">
              Open App Studio
            </Link>
            <Link href="/pricing" className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 font-medium text-[var(--color-fg)]">
              Compare Yearly &amp; One-Time Pricing
            </Link>
          </div>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
