import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Sync & Reliability Lab | ${SITE_CONFIG.productName}`,
  description:
    "How Kaptions keeps word-timed captions accurate without inventing synthetic accuracy percentages — including transparent testing rules and real inline tools.",
  alternates: { canonical: "/benchmarks" },
};

const QUALITY_CHECKS = [
  {
    area: "Consistent Timing Across Long Videos",
    detail: "Captions stay aligned from the start of a clip to the end, even on longer podcast and tutorial videos.",
  },
  {
    area: "Audio Delay Alignment",
    detail: "Clips and screen recordings whose audio begins slightly after video frames are automatically aligned.",
  },
  {
    area: "Instant Inline Word Corrections",
    detail: "Fixing typos, splitting lines, or merging captions never shifts neighboring word timings.",
  },
  {
    area: "Honest Expectations",
    detail: "Heavy background music, overlapping speakers, or quiet speech can still cause occasional word mistakes — you can fix any word right inside Studio.",
  },
] as const;

export default function BenchmarksPage() {
  return (
    <PublicPageShell
      eyebrow="Quality & Sync"
      title="Built for Clean, Reliable Caption Sync."
      description="Clear standards without made-up accuracy claims — every caption remains quick to inspect and edit inline."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Sync & Reliability", path: "/benchmarks" },
        ])}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {QUALITY_CHECKS.map((item) => (
          <section
            key={item.area}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <h2 className="heading text-[21px] text-[var(--color-fg)]">
              {item.area}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
              {item.detail}
            </p>
          </section>
        ))}
      </div>

      <section className="mt-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <h2 className="heading text-[22px] text-[var(--color-fg)]">
          Honest Testing Method (Zero Invented Accuracy Numbers)
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
          Kaptions never publishes synthetic or unverified &ldquo;99% accuracy&rdquo; marketing claims. Every caption accuracy figure we publish will be recorded against permission-cleared sample videos run directly through Kaptions using Sarvam speech recognition (<code className="font-mono text-[13px]">saaras:v4</code>), documenting word errors and failures openly.
        </p>
        <ul className="mt-4 grid gap-2 text-[14.5px] text-[var(--color-fg-muted)] sm:grid-cols-2">
          <li>· Quiet talking-head clip (English &amp; Indian accents)</li>
          <li>· Street ambient noise vlog (mobile mic pickup)</li>
          <li>· Rapid conversational Telugu–English (Tenglish Roman)</li>
          <li>· Bilingual Hindi–English Mixed tech explainer</li>
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3 text-[14px]">
        <Link href="/app" className="rounded-[12px] bg-[#0568fd] px-4 py-2 font-medium text-white">
          Try in Studio
        </Link>
        <Link href="/examples" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium text-[var(--color-fg)]">
          View Output Examples
        </Link>
      </div>
    </PublicPageShell>
  );
}
