import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Please Wait | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function TooManyRequestsPage() {
  return (
    <PublicPageShell
      eyebrow="Slow Down"
      title="Too Many Requests Right Now."
      description="Your finished caption parts stay saved in your browser tab — wait a moment and click Retry."
    >
      <div className="flex flex-wrap gap-3">
        <Link href="/app" className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[14px] font-medium text-white">
          Return to Studio
        </Link>
        <Link
          href="/status"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Check Status
        </Link>
      </div>
    </PublicPageShell>
  );
}
