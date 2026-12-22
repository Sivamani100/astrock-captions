"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error.message);
  }, [error]);

  return (
    <PublicPageShell
      eyebrow="Unexpected Application Error (500)"
      title="Something Interrupted This View."
      description="Your source videos and saved local drafts inside browser storage remain intact."
    >
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[15px] font-medium text-white hover:opacity-90"
        >
          Try again
        </button>
        <Link
          href="/studio"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Return to Studio
        </Link>
        <Link
          href="/status"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Check System Status
        </Link>
      </div>
    </PublicPageShell>
  );
}
