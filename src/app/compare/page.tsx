import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";
import { COMPARISONS } from "@/content/comparisons";

const CMP_IMAGES = [
  "/asserts/card-indigo.jpg",
  "/asserts/visual-pipeline.jpg",
  "/asserts/card-emerald.jpg",
  "/asserts/visual-languages.jpg",
] as const;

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
      description="Where KapnCut excels—and where competitor tools are a better fit today—stated plainly without hype."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Open App Free", href: "/app" }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {COMPARISONS.map((item, idx) => (
          <Link
            key={item.slug}
            href={`/compare/${item.slug}`}
            className="group relative isolate flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[26px] bg-[#0b0b0e] p-6 text-white sm:p-8 transition-transform hover:-translate-y-0.5"
          >
            <div aria-hidden="true" className="grain absolute inset-0 -z-10">
              <img
                src={CMP_IMAGES[idx % CMP_IMAGES.length]}
                alt=""
                className="h-full w-full object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/55" />
            </div>
            <div>
              <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur">
                Reviewed {item.reviewedOn}
              </p>
              <h2 className="heading mt-4 text-[24px] text-white">
                {SITE_CONFIG.productName} vs {item.competitor}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">
                {item.summary}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#93c5fd] group-hover:underline">
              Read comparison <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
