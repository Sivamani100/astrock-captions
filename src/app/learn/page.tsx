import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSafeAreaVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Learn Hub, Safe-Area Guide & Glossary | ${SITE_CONFIG.productName}`,
  description:
    "Plain-English guides for mobile 9:16 caption safe areas, WCAG 2.2 contrast, and technical caption terms.",
};

const GLOSSARY = [
  { term: "16 kHz Mono PCM WAV", def: "Uncompressed audio extracted in your browser via ffmpeg.wasm. Every sample is exactly 1/16,000 s, eliminating compressed-chunk drift." },
  { term: "RMS Quiet Window", def: "Root Mean Square audio energy measured every 40 ms inside the 20–28 s window so chunks split cleanly during pauses instead of mid-word." },
  { term: "WORKERFS", def: "Emscripten filesystem mount letting ffmpeg.wasm read local MP4/MOV/WebM chunks straight from File objects without copying 500 MB in JS heap." },
  { term: "Roman (translit)", def: "Writes spoken Telugu, Hindi, or Tamil in Latin letters for fast Reels/Shorts reading." },
  { term: "Mixed (codemix)", def: "Keeps regional words in native Unicode script while keeping English nouns/terms in Latin script." },
  { term: "SubRip (.srt) & WebVTT (.vtt)", def: "Standard text subtitle formats storing cue start/end times and UTF-8 text." },
] as const;

export default function LearnHubPage() {
  return (
    <PublicPageShell
      eyebrow="Learning Hub"
      title="Caption Safe Zones, Accessibility & Glossary."
      description="Everything creators and editors need to place readable, WCAG-aware subtitles on 9:16 Shorts, Reels, and 16:9 courses."
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={<HeroSafeAreaVisual />}
      primaryCta={{ label: "Try Settings in App", href: "/app" }}
      secondaryCta={{ label: "Open Style Gallery", href: "/templates" }}
    >
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              9:16 Short-Form Safe-Area Guide
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
              <li>· Keep captions between <strong className="text-[var(--color-fg)]">72% and 78% vertical position</strong> so Shorts/Reels channel titles and audio tickers do not cover text.</li>
              <li>· Cap line width around <strong className="text-[var(--color-fg)]">22–24 characters</strong> and 2 visual lines max on Canvas.</li>
              <li>· Use Pop (1.15× over 120 ms) or Highlight for fast speech; Clean outline for dense educational slides.</li>
            </ul>
          </section>

          <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              Accessibility &amp; Contrast Guide
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
              <li>· Our Canvas renderer paints dark outlines + drop shadow behind white and `#facc15` yellow words so captions remain legible even on sunlit sky scenes.</li>
              <li>· Avoid sub-0.3s flicker captions; respect viewers with <code className="font-mono">prefers-reduced-motion</code>.</li>
              <li>· Export `.vtt` alongside `.srt` for screen-reader friendly `<code className="font-mono">&lt;track&gt;</code>` playback on the web.</li>
            </ul>
          </section>
        </div>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[24px] text-[var(--color-fg)]">
            Caption Engineering Glossary
          </h2>
          <dl className="mt-4 grid gap-4 md:grid-cols-2">
            {GLOSSARY.map((g) => (
              <div key={g.term} className="rounded-[16px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
                <dt className="font-semibold text-[var(--color-fg)]">{g.term}</dt>
                <dd className="mt-1 text-[14px] text-[var(--color-fg-muted)]">{g.def}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="flex flex-wrap gap-3 text-[14px]">
          <Link href="/templates" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium">
            Interactive Style Gallery
          </Link>
          <Link href="/blog" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium">
            Read 10 Full Engineering Articles
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
