import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Export UTF-8 SRT & WebVTT (.vtt) | ${SITE_CONFIG.productName}`,
  description:
    "Download watermark-free UTF-8 .srt and WebVTT (.vtt) subtitle files cleanly rounded to milliseconds.",
};

export default function ExportFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Exports"
      title="Watermark-Free SRT & WebVTT Downloads."
      description="Clean UTF-8 .srt and .vtt exports ship today. Direct burned-in MP4 video export is marked Coming Soon."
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
          <span className="rounded-full bg-[var(--color-bg-overlay)] px-3 py-1 text-[11px] font-semibold text-[var(--color-fg-muted)]">
            Coming Soon
          </span>
          <h2 className="heading mt-3 text-[21px] text-[var(--color-fg)]">Burned-In MP4 Render</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Our pure <code className="font-mono">renderCaption()</code> renderer is
            architected for reuse during video export, scheduled next on our{" "}
            <Link href="/roadmap" className="text-[var(--color-accent)] underline">
              Roadmap
            </Link>
            .
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
