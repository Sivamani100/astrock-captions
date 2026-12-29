import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Access Denied (403) | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <PublicPageShell
      eyebrow="Error 403"
      title="Access Restricted."
      description="You do not have permission to view this page."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[15px] font-medium text-white"
        >
          Go Home
        </Link>
        <Link
          href="/app"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)]"
        >
          Open Studio
        </Link>
      </div>
    </PublicPageShell>
  );
}
