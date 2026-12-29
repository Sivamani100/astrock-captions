import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Auto Captions | ${SITE_CONFIG.productName}`,
  description:
    "Generate word-timed captions in Telugu, Hindi, Tamil, and English across Roman, Mixed, and Native scripts directly in your browser.",
  alternates: { canonical: "/features/auto-captions" },
};

export default function AutoCaptionsFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Auto Captions"
      title="Word-Timed Auto Captions Without Cloud Uploads."
      description="Keep your video inside your browser while generating accurate word-timed captions in Telugu, Hindi, Tamil, and English."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Kaptions Studio", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
          { name: "Auto Captions", path: "/features/auto-captions" },
        ])}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Supported Options</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
            <li>· Formats: MP4, MOV, and WebM with no size or time limits</li>
            <li>· Languages: Auto, Telugu, Hindi, Tamil, and English</li>
            <li>· Scripts: Roman (English letters), Mixed, and Native script</li>
            <li>· Custom words: Add names, brands, or local terms anytime</li>
          </ul>
        </section>
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Related Features</h2>
          <div className="mt-3 flex flex-col gap-2 text-[14px] text-[var(--color-accent)]">
            <Link href="/features/styles" className="hover:underline">→ Clean, Highlight &amp; Pop Styles</Link>
            <Link href="/features/editor" className="hover:underline">→ Inline Word Editor &amp; Split/Merge</Link>
            <Link href="/features/export" className="hover:underline">→ MP4, SRT &amp; WebVTT Export</Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
