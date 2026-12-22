import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";
import { USE_CASES } from "@/content/useCases";

export const metadata: Metadata = {
  title: `Use Cases | ${SITE_CONFIG.productName}`,
  description:
    "Workflows for YouTube Shorts, Instagram Reels, Podcasts, Courses, and Marketing Teams.",
};

export default function UseCasesPage() {
  return (
    <PublicPageShell
      eyebrow="Workflows"
      title="Built Around Real Creator Timelines."
      description="Recommended languages, grouping limits, and canvas styles tailored to short vertical clips, podcasts, tutorials, and marketing edits."
      primaryCta={{ label: "Open Studio", href: "/studio" }}
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.map((uc) => (
          <Link
            key={uc.slug}
            href={`/use-cases/${uc.slug}`}
            className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors hover:bg-[var(--color-card-hover)]"
          >
            <div>
              <span className="inline-flex rounded-full bg-[#0568fd]/12 px-3 py-1 font-mono text-[12px] font-semibold text-[#0568fd]">
                {uc.badge}
              </span>
              <h2 className="heading mt-4 text-[22px] text-[var(--color-fg)]">
                {uc.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
                {uc.summary}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--color-accent)]">
              View workflow guide
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
