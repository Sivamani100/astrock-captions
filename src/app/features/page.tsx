import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import {
  GradientVisualBanner,
  HeroPipelineVisual,
} from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Features | ${SITE_CONFIG.productName}`,
  description:
    "Explore working auto-captions, Clean/Highlight/Pop canvas styles, inline word editing, SRT/VTT export, and planned burned-in MP4 features.",
};

const FEATURE_CARDS = [
  {
    status: "Works Today",
    badge: "01 · Local Audio",
    image: "/asserts/visual-pipeline.jpg",
    title: "Auto Captions with Word Timestamps",
    body: "Extract 16 kHz PCM audio locally with ffmpeg.wasm, split cleanly at 20–28 s quiet pauses, and fetch word-level timings in Telugu, Hindi, Tamil, English, or Auto across Roman, Mixed, and Native scripts.",
  },
  {
    status: "Works Today",
    badge: "02 · 60 FPS Canvas",
    image: "/asserts/card-indigo.jpg",
    title: "Clean, Highlight & 120 ms Pop Canvas Styles",
    body: "Pure renderCaption(ctx, caption, time, style, width, height) canvas renderer driving live playback at device pixel ratio with Telugu, Devanagari, Tamil, and Latin webfonts preloaded cleanly.",
  },
  {
    status: "Works Today",
    badge: "03 · Word[] Truth",
    image: "/asserts/visual-tools.jpg",
    title: "Inline Word Editor, Split & Merge",
    body: "Click timestamps to seek immediately, edit misspelled words without changing timestamps, add or delete words cleanly, and warn before resetting manual line breaks when changing grouping rules.",
  },
  {
    status: "Works Today",
    badge: "04 · Zero Watermark",
    image: "/asserts/card-emerald.jpg",
    title: "SRT, WebVTT & Cloud Project Drafts",
    body: "Download frame-accurate UTF-8 .srt and WebVTT (.vtt) files with zero watermarks, sync saved drafts under /app with Postgres RLS, and fix external subtitle files with /tools.",
  },
] as const;

const PLANNED_SECTIONS = [
  {
    status: "Coming Soon",
    title: "Burned-In MP4 Video Export",
    body: "Exporting final MP4 files with captions burned directly into pixels—reusing the exact same renderCaption canvas function—is architected in our roadmap and intentionally withheld until encoder UX is verified.",
  },
  {
    status: "Active Engine",
    title: "YouPI-PG Direct UPI Billing & Quotas",
    body: "Supports Free (₹0), Feel It (₹15), Week Pass (₹69), Editor plans, and stackable +120 min top-ups via direct UPI checkout and idempotent webhook/admin UTR reconciliation.",
  },
] as const;

export default function FeaturesPage() {
  return (
    <PublicPageShell
      eyebrow="Capabilities"
      title="Built for Accurate Sync, Not Empty Checklists."
      description="Every feature marked Works Today runs end to end in Studio right now. Upcoming capabilities are clearly labeled."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open KapnCut App", href: "/app" }}
      secondaryCta={{ label: "Test Style Presets", href: "/templates" }}
    >
      <div className="space-y-8">
        <div className="grid gap-5 md:grid-cols-2">
          {FEATURE_CARDS.map((item) => (
            <section
              key={item.title}
              className="relative isolate flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[26px] bg-[#0b0b0e] p-6 text-white sm:rounded-[32px] sm:p-8"
            >
              <div aria-hidden="true" className="grain absolute inset-0 -z-10">
                <img
                  src={item.image}
                  alt=""
                  className="h-full w-full object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] font-medium text-white backdrop-blur">
                  {item.badge}
                </span>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                  {item.status}
                </span>
              </div>

              <div className="mt-8 rounded-[18px] border border-white/15 bg-black/50 p-5 backdrop-blur-md">
                <h2 className="heading text-[22px] leading-tight tracking-[-0.03em] text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">
                  {item.body}
                </p>
              </div>
            </section>
          ))}
        </div>

        <GradientVisualBanner
          eyebrow="Zero Video Upload Architecture"
          title="Multi-script Indic & English captions straight in your browser tab."
          description="Switch live between Roman (translit), Mixed (codemix), and Native script previews without waiting for 500 MB MP4 files to upload over slow data connections."
          image="/asserts/visual-languages.jpg"
          ctaLabel="Explore Language Guides"
          ctaHref="/languages/telugu"
          bullets={[
            "Auto, Telugu (te-IN), Hindi (hi-IN), Tamil (ta-IN) & English (en-IN)",
            "Up to 50 custom brand, guest, and slang keyterms",
            "Device-pixel-ratio canvas with 120 ms Pop scaling",
          ]}
        />

        <div className="grid gap-4 md:grid-cols-2">
          {PLANNED_SECTIONS.map((item) => (
            <section
              key={item.title}
              className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7"
            >
              <span className="inline-flex rounded-full bg-[var(--color-bg-overlay)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
                {item.status}
              </span>
              <h2 className="heading mt-3 text-[20px] tracking-[-0.03em] text-[var(--color-fg)]">
                {item.title}
              </h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[var(--color-fg-muted)]">
                {item.body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/tools"
            className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Try Free Subtitle Tools
          </Link>
          <Link
            href="/roadmap"
            className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            View Public Roadmap
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
