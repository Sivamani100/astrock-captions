import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Rate Limited (429) | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function TooManyRequestsPage() {
  return (
    <PublicPageShell
      eyebrow="HTTP 429 · Slow Down"
      title="Too Many Requests Right Now."
      description="Already completed chunks remain cached inside Studio—wait a moment and click Retry rather than re-uploading your video."
    >
      <div className="flex flex-wrap gap-3">
        <Link href="/studio" className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[14px] font-medium text-white">
          Return to Studio
        </Link>
        <Link
          href="/status"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Check API Status
        </Link>
      </div>
    </PublicPageShell>
  );
}
