import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Layers, Sparkles, Type } from "lucide-react";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { CAPTION_TEMPLATE_CATEGORIES, CAPTION_TEMPLATES } from "@/config/captionTemplates";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { STUDIO_FONT_CATALOG } from "@/lib/studio/fonts";

export const metadata: Metadata = buildPageMetadata({
  title: `Caption Styles, Fonts & Animations | ${SITE_CONFIG.productName}`,
  description: `Discover how ${SITE_CONFIG.productName} combines ${CAPTION_TEMPLATES.length} templates across 8 categories, ${STUDIO_FONT_CATALOG.length} Google fonts, custom colors, and 15 animations in your browser.`,
  path: "/features/styles",
});

const CATEGORY_GUIDE = [
  {
    name: "Minimal",
    summary: "Clean Sans, ambient cinema shadows, and quiet opacity focus for explainers, documentaries, and tutorials.",
  },
  {
    name: "Glass & Pill",
    summary: "Frosted translucent bars, rounded word capsules, Milk & Obsidian strips, and highlighter swipes with crisp borders.",
  },
  {
    name: "Editorial",
    summary: "High-contrast serif + grotesque pairings (Fraunces, Cormorant, Playfair, Instrument Serif) with tracked two-tier layouts.",
  },
  {
    name: "Signature Script",
    summary: "Stacked calligraphy headers paired smoothly over clean caps with hand-drawn underlines.",
  },
  {
    name: "Kinetic",
    summary: "Rhythmic stair steps, scale emphasis, soft bounce, blur reveals, and character-by-character typing.",
  },
  {
    name: "Viral Reels & Neon Glow",
    summary: "Punchy single-glance word emphasis, luminous halo blooms, and Bold Poster layouts designed for 9:16 viewing.",
  },
] as const;

export default function StylesFeaturePage() {
  return (
    <PublicPageShell
      eyebrow={`Feature · Styles & Typography`}
      title={`${CAPTION_TEMPLATES.length} Styles Across ${CAPTION_TEMPLATE_CATEGORIES.length} Categories.`}
      description={`Customize every caption using ${STUDIO_FONT_CATALOG.length} Google fonts, 15 word-level motion effects, hex color pickers, and browser-saved looks — all rendered identically in live preview and 1080p MP4 export.`}
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Browse Live 120 Style Gallery", href: "/templates" }}
      secondaryCta={{ label: "Open Studio Free", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
          { name: "Styles", path: "/features/styles" },
        ])}
      />

      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_GUIDE.map((item) => (
            <section
              key={item.name}
              className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
            >
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0568fd]">
                <Layers className="h-3.5 w-3.5" />
                Style Category
              </p>
              <h2 className="heading mt-2 text-[21px] text-[var(--color-fg)]">
                {item.name}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--color-fg-muted)]">
                {item.summary}
              </p>
            </section>
          ))}
        </div>

        <section className="grid gap-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="heading flex items-center gap-2 text-[21px] text-[var(--color-fg)]">
              <Type className="h-5 w-5 text-[#0568fd]" />
              {STUDIO_FONT_CATALOG.length} Display, Sans, Serif &amp; Script Fonts
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
              Every template loads authentic webfont weights cleanly without synthetic faux-bold clipping, and falls back seamlessly across 13 Indic Noto fonts for Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, and more.
            </p>
          </div>
          <div>
            <h2 className="heading flex items-center gap-2 text-[21px] text-[var(--color-fg)]">
              <Sparkles className="h-5 w-5 text-[#0568fd]" />
              Interactive Style Gallery
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
              Want to test any of the {CAPTION_TEMPLATES.length} templates live on sample English, Telugu, Hindi, and Tamil phrases right now?
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-[14px]">
              <Link
                href="/templates"
                className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 font-semibold text-white hover:opacity-90"
              >
                Open Live Style Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/learn"
                className="inline-flex items-center rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
              >
                Placement &amp; Safe Zone Guide
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
