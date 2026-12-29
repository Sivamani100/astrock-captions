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
    "Explore Kaptions features: browser-only auto captions, 120 animated templates, inline editing, HD MP4 video export, and clean SRT/VTT files — all 100% free.",
  alternates: { canonical: "/features" },
};

const FEATURE_CARDS = [
  {
    status: "Free & Unlimited",
    badge: "01 · Browser Audio",
    image: "/asserts/visual-pipeline.jpg",
    title: "Automatic Word-Timed Captions",
    body: "Drop any MP4, MOV, or WebM video and generate accurate word-timed captions in Auto, Telugu, Hindi, Tamil, or English across Roman, Mixed, and Native script styles.",
  },
  {
    status: "120 Templates",
    badge: "02 · Live Preview",
    image: "/asserts/card-indigo.jpg",
    title: "Clean, Highlight & Pop Styles",
    body: "Preview captions live over your video with Clean, Highlight, Pop, glow, outline, shadow, and custom font styles — all unlocked for free.",
  },
  {
    status: "Simple Editor",
    badge: "03 · Inline Editing",
    image: "/asserts/visual-tools.jpg",
    title: "Edit Words, Split & Merge Easily",
    body: "Click timestamps to jump straight to any moment, fix spellings inline without losing timing, and split or merge caption lines in seconds.",
  },
  {
    status: "No Watermark",
    badge: "04 · Clean Exports",
    image: "/asserts/card-emerald.jpg",
    title: "Captioned MP4, SRT, WebVTT & Text",
    body: "Download ready-to-share HD MP4 videos with captions burned in, or export clean .srt, .vtt, and .txt files — saved drafts stay strictly in your browser.",
  },
] as const;

export default function FeaturesPage() {
  return (
    <PublicPageShell
      eyebrow="Capabilities"
      title="Simple, Powerful Captions — 100% Free."
      description="Every feature in Kaptions runs directly in your browser with no accounts, no cloud saving, no pricing, and no limits."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Kaptions Studio", href: "/app" }}
      secondaryCta={{ label: "Browse Style Gallery", href: "/templates" }}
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
          eyebrow="Browser-Only Privacy"
          title="Multi-script Indic & English captions straight in your browser."
          description="Switch cleanly between Roman, Mixed, and Native script previews without waiting for large videos to upload to a cloud server."
          image="/asserts/visual-languages.jpg"
          ctaLabel="Explore Language Guides"
          ctaHref="/languages/telugu"
          bullets={[
            "Auto, Telugu, Hindi, Tamil & English supported",
            "Add custom names and brand words anytime",
            "100% free with zero watermarks or restrictions",
          ]}
        />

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
            View Roadmap
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
