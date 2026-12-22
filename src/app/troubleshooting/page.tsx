import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";
import { TROUBLESHOOTING_ITEMS } from "@/content/help";

export const metadata: Metadata = {
  title: `Troubleshooting | ${SITE_CONFIG.productName}`,
  description:
    "Resolve common upload errors, wrong language script output, audio offset drift, and worker load issues.",
};

export default function TroubleshootingPage() {
  return (
    <PublicPageShell
      eyebrow="Diagnostics"
      title="Fix Common Upload & Caption Issues."
      description="Real causes and verified fixes for container validation, late audio streams, script modes, and chunk retries."
      primaryCta={{ label: "Open Studio", href: "/studio" }}
    >
      <div className="space-y-4">
        {TROUBLESHOOTING_ITEMS.map((item) => (
          <section
            key={item.issue}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7"
          >
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              {item.issue}
            </h2>
            <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
              <strong className="text-[var(--color-fg)]">Cause: </strong>
              {item.cause}
            </p>
            <p className="mt-1.5 text-[14px] text-[var(--color-fg-muted)]">
              <strong className="text-[var(--color-fg)]">Fix: </strong>
              {item.fix}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3 text-[14px]">
        <Link
          href="/tools/srt-time-shifter"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Open SRT Time Shifter
        </Link>
        <Link
          href="/contact"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Report an Issue
        </Link>
      </div>
    </PublicPageShell>
  );
}
