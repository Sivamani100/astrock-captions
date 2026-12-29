import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Export Captioned MP4, SRT & WebVTT | ${SITE_CONFIG.productName}`,
  description:
    "Download captioned HD MP4 videos alongside watermark-free .srt, .vtt, and .txt files completely free.",
  alternates: { canonical: "/features/export" },
};

export default function ExportFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Exports"
      title="Free MP4 Video, SRT & WebVTT Downloads."
      description="Export HD MP4 videos with captions burned in, or download clean subtitle files right in your browser — always watermark-free."
      heroImage="/asserts/card-emerald.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
          { name: "Export", path: "/features/export" },
        ])}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-600">
            Free · No Watermark
          </span>
          <h2 className="heading mt-3 text-[21px] text-[var(--color-fg)]">SRT, WebVTT &amp; Text Files</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Download clean subtitles ready for Premiere Pro, DaVinci Resolve, YouTube Studio, and HTML5 web players in Telugu, Hindi, Tamil, and English.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13px] text-[var(--color-accent)]">
            <Link href="/tools/srt-to-vtt" className="underline">SRT to VTT</Link>
            <Link href="/tools/vtt-to-srt" className="underline">VTT to SRT</Link>
            <Link href="/tools/srt-to-txt" className="underline">SRT to TXT</Link>
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-600">
            Free · Full HD
          </span>
          <h2 className="heading mt-3 text-[21px] text-[var(--color-fg)]">Captioned MP4 Video Export</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Render 1080p or 720p MP4 videos with your chosen caption template, fonts, and animations burned straight into the video inside your browser.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
