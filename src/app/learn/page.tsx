import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSafeAreaVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Learn Hub & Placement Guide | ${SITE_CONFIG.productName}`,
  description:
    "Simple guides for placing readable captions on Shorts, Reels, and widescreen videos, plus clear definitions.",
  alternates: { canonical: "/learn" },
};

const GLOSSARY = [
  { term: "Browser-Only Processing", def: "Your video file stays right on your device while captions are prepared inside your browser tab." },
  { term: "Roman Script", def: "Writes spoken Telugu, Hindi, or Tamil in English letters so viewers can read quickly on mobile." },
  { term: "Mixed Script", def: "Keeps regional words in native script while leaving English words in English." },
  { term: "Native Script", def: "Displays the complete caption in native Telugu, Hindi, Tamil, or English script." },
  { term: "SRT & WebVTT", def: "Standard subtitle file formats (.srt and .vtt) used by video editors, YouTube, and web players." },
  { term: "Local Drafts", def: "Saved projects stay directly in your browser on your device with zero cloud storage." },
] as const;

export default function LearnHubPage() {
  return (
    <PublicPageShell
      eyebrow="Learning Hub"
      title="Caption Placement, Readability & Guide."
      description="Everything creators need to place clean, easy-to-read captions on Shorts, Reels, and widescreen videos."
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={<HeroSafeAreaVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
      secondaryCta={{ label: "Browse Style Gallery", href: "/templates" }}
    >
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              Vertical Video Placement Tips
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
              <li>· Raise captions slightly above the bottom edge so video descriptions and app buttons never cover text.</li>
              <li>· Keep 3 to 4 words per line so viewers can read effortlessly at a glance.</li>
              <li>· Use Pop or Highlight templates for fast talking videos, and Clean for calm tutorials.</li>
            </ul>
          </section>

          <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              Readability &amp; Contrast
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
              <li>· High-contrast outlines and soft shadows keep captions legible even over bright outdoor scenes.</li>
              <li>· Export `.vtt` alongside `.srt` when publishing videos to web players for improved accessibility.</li>
              <li>· Pick your favorite fonts and colors inside Studio Text Style anytime.</li>
            </ul>
          </section>
        </div>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[24px] text-[var(--color-fg)]">
            Simple Guide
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
            Read Creator Guides
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
