import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Roadmap | ${SITE_CONFIG.productName}`,
  description:
    "What is available today on Kaptions.in and what we are exploring next.",
  alternates: { canonical: "/roadmap" },
};

const ROADMAP = [
  {
    bucket: "Available Free Today",
    items: [
      "Browser-only video captioning with zero sign-up and zero cloud saving",
      "Auto, Telugu, Hindi, Tamil, and English in Roman, Mixed, and Native scripts",
      "Over 80 caption templates, custom fonts, colors, shadows, and animations",
      "Inline word editing, caption splitting and merging, and silence finder",
      "Free watermark-free MP4 video export, SRT, WebVTT, TXT, and six subtitle utilities",
    ],
  },
  {
    bucket: "Planned Next",
    items: [
      "More regional Indian and international languages",
      "Additional expressive caption templates and layout presets",
      "Optional subtitle translation tracks",
    ],
  },
] as const;

export default function RoadmapPage() {
  return (
    <PublicPageShell
      eyebrow="Roadmap"
      title="What Works Today & What’s Coming Next."
      description="Everything in Kaptions Studio is 100% free and browser-based."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {ROADMAP.map((group) => (
          <section
            key={group.bucket}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              {group.bucket}
            </h2>
            <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
              {group.items.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-6 text-[14px] text-[var(--color-fg-muted)]">
        Want to suggest a language or feature?{" "}
        <Link href="/feedback" className="text-[var(--color-accent)] underline">
          Share feedback →
        </Link>
      </p>
    </PublicPageShell>
  );
}
