import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Auto Captions With Word Timing | ${SITE_CONFIG.productName}`,
  description:
    "Generate word-timed captions in Telugu, Hindi, Tamil, and English across Roman, Mixed, and Native scripts using local audio extraction.",
};

export default function AutoCaptionsFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Works Today"
      title="Word-Timed Auto Captions Without Uploading Raw Video."
      description="Extract 16 kHz mono WAV locally in browser FFmpeg, slice cleanly at quiet pauses under 30 s, and transcribe via Sarvam Saaras v4."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Generate Captions in App", href: "/app" }}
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
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Settings &amp; Limits</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
            <li>· Formats: MP4, MOV, WebM up to 500 MB &amp; 10 minutes</li>
            <li>· Languages: Auto, Telugu (te-IN), Hindi (hi-IN), Tamil (ta-IN), English (en-IN)</li>
            <li>· Scripts: Roman (`translit`), Mixed (`codemix`), Native (`transcribe`)</li>
            <li>· Keyterms: Up to 50 domain words or brand handles (64 chars each)</li>
          </ul>
        </section>
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Related Workflows</h2>
          <div className="mt-3 flex flex-col gap-2 text-[14px] text-[var(--color-accent)]">
            <Link href="/features/styles" className="hover:underline">→ Clean, Highlight &amp; Pop Canvas Styles</Link>
            <Link href="/features/editor" className="hover:underline">→ Word Editor &amp; Split/Merge</Link>
            <Link href="/features/export" className="hover:underline">→ UTF-8 SRT &amp; WebVTT Export</Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
