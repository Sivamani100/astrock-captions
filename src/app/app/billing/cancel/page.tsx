"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function CancelPlanPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCancelRenewal = async () => {
    if (!isSupabaseConfigured()) return;
    setSaving(true);
    const supabase = createClient();
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) {
      setStatus("Please log in to modify your subscription.");
      setSaving(false);
      return;
    }
    const { error } = await supabase
      .from("subscriptions")
      .update({ cancel_at_period_end: true })
      .eq("user_id", userRes.user.id);

    setSaving(false);
    setStatus(
      error
        ? error.message
        : "Auto-renewal cancelled (`cancel_at_period_end = true`). Remaining period access & saved projects stay active."
    );
  };

  return (
    <AppWorkspaceShell
      eyebrow="Subscription Management"
      title="Cancel Auto-Renewal or Downgrade"
      description="Cancelling stops future renewals cleanly while preserving existing SRT/VTT projects."
      activeTab="billing"
    >
      <div className="max-w-xl space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <p className="text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
          Under our{" "}
          <Link href="/refund-policy" className="text-[var(--color-accent)] underline">
            Refund &amp; Cancellation Policy
          </Link>
          , stopping renewal does not erase captions you created.
        </p>

        {status && (
          <p className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-bg)] p-3 text-[13px] text-[var(--color-fg)]">
            {status}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleCancelRenewal()}
            className="rounded-[12px] border border-red-500/40 bg-red-500/10 px-4 py-2 text-[14px] font-medium text-red-500 hover:bg-red-500/20"
          >
            {saving ? "Updating..." : "Confirm Cancel Auto-Renewal"}
          </button>
          <Link
            href="/app/billing"
            className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]"
          >
            Back to Billing
          </Link>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
