import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Session Expired | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function SessionExpiredPage() {
  return (
    <PublicPageShell
      eyebrow="Session Expired"
      title="Your Login Session Timed Out."
      description="Sign back in cleanly. Any unsaved work inside Studio browser memory stays separate until refreshed."
    >
      <div className="flex flex-wrap gap-3">
        <Link href="/login" className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[14px] font-medium text-white">
          Sign in again
        </Link>
        <Link
          href="/studio"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Open Studio
        </Link>
      </div>
    </PublicPageShell>
  );
}
