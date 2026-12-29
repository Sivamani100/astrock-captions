import React from "react";
import { Info } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function DraftLegalBanner({ extraNote }: { extraNote?: string }) {
  return (
    <div
      role="note"
      className="mb-8 flex items-start gap-3 rounded-[20px] border border-[#0568fd]/25 bg-[#0568fd]/8 p-4 text-[14px] text-[var(--color-fg)]"
    >
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0568fd]" />
      <div>
        <p className="font-semibold">
          {SITE_CONFIG.productName} ({SITE_CONFIG.domain}) · Last updated {SITE_CONFIG.lastUpdated}
        </p>
        <p className="mt-1 text-[var(--color-fg-muted)]">
          Everything in {SITE_CONFIG.productName} runs in your browser without cloud accounts or paid plans.
          {extraNote ? ` ${extraNote}` : ""}
        </p>
      </div>
    </div>
  );
}
