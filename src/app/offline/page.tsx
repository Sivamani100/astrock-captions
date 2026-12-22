import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";

export const metadata: Metadata = {
  title: "Offline | Captio",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <PublicPageShell
      eyebrow="Network Offline"
      title="Internet Connection Lost."
      description="Speech-to-text transcription needs an active connection to /api/transcribe, though existing local subtitle tools work offline."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/tools/srt-to-vtt"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[15px] font-medium text-white"
        >
          Open Offline SRT to VTT Tool
        </Link>
        <Link
          href="/app"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)]"
        >
          View Saved Local Drafts
        </Link>
      </div>
    </PublicPageShell>
  );
}
