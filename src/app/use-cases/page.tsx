import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSafeAreaVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";
import { USE_CASES } from "@/content/useCases";

const UC_IMAGES = [
  "/asserts/card-indigo.jpg",
  "/asserts/card-emerald.jpg",
  "/asserts/visual-pipeline.jpg",
  "/asserts/visual-languages.jpg",
  "/asserts/visual-tools.jpg",
] as const;

export const metadata: Metadata = {
  title: `Use Cases | ${SITE_CONFIG.productName}`,
  description:
    "Workflows for YouTube Shorts, Instagram Reels, Podcasts, Courses, and Marketing Teams.",
  alternates: { canonical: "/use-cases" },
};

export default function UseCasesPage() {
  return (
    <PublicPageShell
      eyebrow="Workflows"
      title="Built Around Real Creator Timelines."
      description="Recommended languages, grouping limits, and canvas styles tailored to short vertical clips, podcasts, tutorials, and marketing edits."
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroSafeAreaVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.map((uc, idx) => (
          <Link
            key={uc.slug}
            href={`/use-cases/${uc.slug}`}
            className="group relative isolate flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[26px] bg-[#0b0b0e] p-6 text-white transition-transform hover:-translate-y-0.5"
          >
            <div aria-hidden="true" className="grain absolute inset-0 -z-10">
              <img
                src={UC_IMAGES[idx % UC_IMAGES.length]}
                alt=""
                className="h-full w-full object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/55" />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#facc15] backdrop-blur">
                {uc.badge}
              </span>
            </div>

            <div className="mt-8 rounded-[16px] border border-white/15 bg-black/50 p-4 backdrop-blur-md">
              <h2 className="heading text-[21px] text-white">
                {uc.title}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/80">
                {uc.summary}
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#93c5fd] group-hover:underline">
                View workflow guide
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
