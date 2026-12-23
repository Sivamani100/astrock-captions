import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Export 1080p Captioned MP4, SRT & WebVTT | ${SITE_CONFIG.productName}`,
  description:
    "Render and download 1080p H.264 MP4 videos with burned-in animated captions plus watermark-free UTF-8 .srt and WebVTT (.vtt) subtitle files.",
};

export default function ExportFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Exports"
      title="1080p Captioned MP4, SRT & WebVTT Downloads."
      description="Export 1080p HD MP4 videos with burned-in word-timed captions right in your browser alongside clean UTF-8 .srt and .vtt subtitle files."
      heroImage="/asserts/card-emerald.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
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
            Works Today
          </span>
          <h2 className="heading mt-3 text-[21px] text-[var(--color-fg)]">SRT &amp; WebVTT Files</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Millisecond formatting prevents invalid `1000 ms` rollovers even past 1 hour,
            preserving Telugu, Hindi, and Tamil UTF-8 scripts cleanly.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13px] text-[var(--color-accent)]">
            <Link href="/tools/srt-to-vtt" className="underline">SRT to VTT</Link>
            <Link href="/tools/vtt-to-srt" className="underline">VTT to SRT</Link>
            <Link href="/tools/srt-to-txt" className="underline">SRT to TXT</Link>
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-600">
            Works Today · 1080p HD
          </span>
          <h2 className="heading mt-3 text-[21px] text-[var(--color-fg)]">Burned-In 1080p MP4 Render</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Reuses our exact <code className="font-mono">renderCaption()</code> canvas
            pipeline inside Studio to composite 1080p frames with your active template,
            animations, and AAC audio straight in your browser.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
