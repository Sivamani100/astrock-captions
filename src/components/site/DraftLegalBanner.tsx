import React from "react";
import { Scale } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function DraftLegalBanner({ extraNote }: { extraNote?: string }) {
  return (
    <div
      role="note"
      className="mb-8 flex items-start gap-3 rounded-[20px] border border-amber-500/40 bg-amber-500/10 p-4 text-[14px] text-[var(--color-fg)]"
    >
      <Scale className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
      <div>
        <p className="font-semibold">
          Legal Draft — Review by a qualified lawyer before launch
        </p>
        <p className="mt-1 text-[var(--color-fg-muted)]">
          Last updated {SITE_CONFIG.lastUpdated}. Brackets marked{" "}
          <code className="rounded bg-[var(--color-bg-overlay)] px-1.5 py-0.5 font-mono text-[12px]">
            [NEEDS INPUT]
          </code>{" "}
          must be filled with verified {SITE_CONFIG.companyName} entity details
          before production release or Razorpay merchant verification.
          {extraNote ? ` ${extraNote}` : ""}
        </p>
      </div>
    </div>
  );
}
