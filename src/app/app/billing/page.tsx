import type { Metadata } from "next";
import Link from "next/link";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { BILLING_NOTES, PLAN_TIERS } from "@/config/plans";
import { SITE_CONFIG } from "@/config/site";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: `Billing & Plans | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default async function BillingPreviewPage() {
  const claims = await getVerifiedUserClaims();
  let currentPlanId: string | null = null;
  let subStatus: string | null = null;

  if (claims?.sub) {
    try {
      const supabase = await createClient();
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("plan_id, status")
        .eq("user_id", claims.sub)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      currentPlanId = sub?.plan_id ?? "browser-free";
      subStatus = sub?.status ?? "active";
    } catch {
      currentPlanId = null;
    }
  }

  return (
    <AppWorkspaceShell
      eyebrow="Workspace Billing"
      title="Plan & Razorpay Billing Readiness"
      description="Current subscription state and Razorpay checkout integration readiness."
      activeTab="billing"
    >
      <div className="space-y-6">
        {currentPlanId && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5 text-[14px]">
            <div>
              <strong className="text-[var(--color-fg)]">Active Account Plan:</strong>{" "}
              <span className="font-mono text-[var(--color-accent)]">{currentPlanId}</span>{" "}
              ({subStatus})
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
                Cancel / Downgrade
              </Link>
            </div>
          </div>
        )}

        <div className="rounded-[24px] border border-amber-500/35 bg-amber-500/10 p-6 text-[14px]">
          <p className="font-semibold text-[var(--color-fg)]">
            Live Razorpay Checkout Awaits Merchant Pricing &amp; Keys
          </p>
          <p className="mt-1 text-[var(--color-fg-muted)]">
            HMAC signature verification (<code className="font-mono">src/lib/razorpay.ts</code>),
            idempotent <code className="font-mono">/api/billing/webhook</code> deduplication,
            and Postgres subscription/invoice tables are ready. Paid checkout opens once{" "}
            {SITE_CONFIG.needsInput.razorpayCreds} and {SITE_CONFIG.needsInput.paidPricing}{" "}
            are configured.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {PLAN_TIERS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-[20px] border p-5 ${
                currentPlanId === plan.id
                  ? "border-[#0568fd] bg-[var(--color-card)]"
                  : "border-[var(--color-line)] bg-[var(--color-card)]"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
                {currentPlanId === plan.id ? "Current Plan" : plan.badge}
              </p>
              <h2 className="heading mt-2 text-[20px] text-[var(--color-fg)]">
                {plan.name}
              </h2>
              <p className="heading mt-3 text-[26px] text-[var(--color-fg)]">
                {plan.monthlyPriceInr}
              </p>
              <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
                {plan.minutesRule}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[14px] text-[var(--color-fg-muted)]">
          <p>{BILLING_NOTES.gateway}</p>
          <p className="mt-2">{BILLING_NOTES.taxes}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/app" className="rounded-[12px] bg-[#0568fd] px-4 py-2 font-medium text-white">
              Open App Studio
            </Link>
            <Link href="/pricing" className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 font-medium text-[var(--color-fg)]">
              Public Pricing Comparison
            </Link>
          </div>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
