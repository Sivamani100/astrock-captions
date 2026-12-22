import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";
import { COMPARISONS } from "@/content/comparisons";

export const metadata: Metadata = {
  title: `Comparisons & Alternatives | ${SITE_CONFIG.productName}`,
  description:
    "Factual, dated side-by-side comparisons against FluxoCut, Submagic, VEED, and Kapwing.",
};

export default function CompareIndexPage() {
  return (
    <PublicPageShell
      eyebrow="Factual Comparisons · Reviewed 22 December 2026"
      title="Honest Alternatives Comparison."
      description="Where Captio excels—and where competitor tools are a better fit today—stated plainly without hype."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {COMPARISONS.map((item) => (
          <Link
            key={item.slug}
            href={`/compare/${item.slug}`}
            className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8 hover:bg-[var(--color-card-hover)]"
          >
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)]">
                Reviewed {item.reviewedOn}
              </p>
              <h2 className="heading mt-2 text-[24px] text-[var(--color-fg)]">
                {SITE_CONFIG.productName} vs {item.competitor}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
                {item.summary}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--color-accent)]">
              Read comparison <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
