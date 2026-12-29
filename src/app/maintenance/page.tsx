import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Scheduled Maintenance | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <PublicPageShell
      eyebrow="Maintenance"
      title="Quick Update In Progress."
      description="Check live status or use our free browser subtitle tools while this update wraps up."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/status"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[15px] font-medium text-white"
        >
          Check System Status
        </Link>
        <Link
          href="/tools"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)]"
        >
          Free Subtitle Tools
        </Link>
      </div>
    </PublicPageShell>
  );
}
