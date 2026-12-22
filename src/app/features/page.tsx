import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Features | ${SITE_CONFIG.productName}`,
  description:
    "Explore working auto-captions, Clean/Highlight/Pop canvas styles, inline word editing, SRT/VTT export, and planned burned-in MP4 features.",
};

const FEATURE_SECTIONS = [
  {
    status: "Works Today",
    title: "Auto Captions with Word Timestamps",
    body: "Extract 16 kHz PCM audio locally with ffmpeg.wasm, split cleanly at 20–28 s quiet pauses, and fetch word-level timings in Telugu, Hindi, Tamil, English, or Auto detection across Roman (translit), Mixed (codemix), and Native (transcribe) modes.",
  },
  {
    status: "Works Today",
    title: "Clean, Highlight & 120 ms Pop Canvas Styles",
    body: "Pure renderCaption(ctx, caption, time, style, width, height) canvas renderer driving live playback at device pixel ratio with Telugu, Devanagari, Tamil, and Latin webfont loading before draw, vertical position slider, and font scale controls.",
  },
  {
    status: "Works Today",
    title: "Inline Word Editor, Split & Merge",
    body: "Click timestamps to seek immediately, edit misspelled words without changing their timestamps, add or delete words cleanly, split a long line at any word, merge adjacent cues, and warn before resetting manual line breaks when changing grouping rules.",
  },
  {
    status: "Works Today",
    title: "SRT, WebVTT & Local Project Drafts",
    body: "Download frame-accurate UTF-8 .srt and WebVTT (.vtt) files with zero watermarks, save caption drafts to /app inside your browser, and fix external subtitle files with free /tools utilities.",
  },
  {
    status: "Coming Soon",
    title: "Burned-In MP4 Video Export",
    body: "Exporting final MP4 files with captions burned directly into pixels—reusing the exact same renderCaption canvas function—is architected in our roadmap and intentionally withheld until server/client encoder UX is verified.",
  },
  {
    status: "Coming Soon",
    title: "Cloud Workspaces, Accounts & Razorpay Plans",
    body: "Persistent cross-device project storage, authenticated team seats, and Razorpay billing will roll out once database credentials and merchant details are configured.",
  },
] as const;

export default function FeaturesPage() {
  return (
    <PublicPageShell
      eyebrow="Capabilities"
      title="Built for Accurate Sync, Not Empty Checklists."
      description="Every feature marked Works Today runs end to end in Studio right now. Upcoming capabilities are labeled Coming Soon."
      primaryCta={{ label: "Open Caption Studio", href: "/studio" }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {FEATURE_SECTIONS.map((item) => (
          <section
            key={item.title}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <span
              className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                item.status === "Works Today"
                  ? "bg-emerald-500/15 text-emerald-600"
                  : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
              }`}
            >
              {item.status}
            </span>
            <h2 className="heading mt-4 text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
              {item.title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
              {item.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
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
    </PublicPageShell>
  );
}
