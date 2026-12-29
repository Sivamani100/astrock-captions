import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `How It Works | ${SITE_CONFIG.productName}`,
  description:
    "See how Kaptions.in creates word-timed captions right in your browser — simple, private, and 100% free.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  {
    num: "01",
    title: "Drop Your Video",
    badge: "Browser Only",
    details: [
      "Works with MP4, MOV, and WebM videos in portrait, wide, or square format.",
      "No file size limits, duration limits, or sign-up steps.",
      "Your original video never leaves your device.",
    ],
  },
  {
    num: "02",
    title: "Local Audio Extraction",
    badge: "Stays on Device",
    details: [
      "Kaptions prepares the spoken audio right inside your browser tab.",
      "Automatically detects pauses so sentences stay clean and natural.",
      "Nothing is uploaded or saved to any cloud storage bucket.",
    ],
  },
  {
    num: "03",
    title: "Word-by-Word Captions",
    badge: "5 Languages",
    details: [
      "Supports Auto, Telugu, Hindi, Tamil, and English.",
      "Choose Roman (English letters), Mixed, or Native script anytime.",
      "Add custom names or brand words for better accuracy.",
    ],
  },
  {
    num: "04",
    title: "Pick From 120 Caption Styles",
    badge: "Live Preview",
    details: [
      "Try Clean, Highlight, and animated Pop templates right over your video.",
      "Adjust font, color, text size, shadow, glow, and position with simple sliders.",
      "Save your favorite looks directly in your browser.",
    ],
  },
  {
    num: "05",
    title: "Edit Lines & Timing Inline",
    badge: "Instant Edit",
    details: [
      "Click any caption line to fix spelling without breaking audio sync.",
      "Click timestamps or drag along the timeline to jump straight to any word.",
      "Split long lines or merge short lines in one click.",
    ],
  },
  {
    num: "06",
    title: "Export Video or Subtitles Free",
    badge: "No Watermark",
    details: [
      "Download an HD captioned MP4 video ready to post anywhere.",
      "Download clean SRT, WebVTT, or plain text transcript files.",
      "Save project drafts locally in your browser to revisit anytime.",
    ],
  },
] as const;

export default function HowItWorksPage() {
  return (
    <PublicPageShell
      eyebrow="Simple Workflow"
      title="Six Easy Steps From Video to Captions."
      description="Everything runs right in your browser on Kaptions.in — completely free, clean, and unrestricted."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Kaptions Studio", href: "/app" }}
      secondaryCta={{ label: "Privacy & Browser Safety", href: "/security" }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {STEPS.map((stage) => (
          <section
            key={stage.num}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#0568fd]/12 px-3 py-1 font-mono text-[12px] font-semibold text-[#0568fd]">
                STEP {stage.num}
              </span>
              <span className="text-[12px] font-medium text-[var(--color-fg-subtle)]">
                {stage.badge}
              </span>
            </div>
            <h2 className="heading mt-4 text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
              {stage.title}
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
              {stage.details.map((line) => (
                <li key={line}>· {line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <div>
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            Ready to caption your video?
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
            Open Studio directly — no account, no cloud saving, no restrictions.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/security"
            className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Browser Privacy
          </Link>
          <Link
            href="/app"
            className="rounded-[14px] bg-[#0568fd] px-4 py-2.5 text-[14px] font-medium text-white hover:opacity-90"
          >
            Open Studio Free
          </Link>
        </div>
      </section>
    </PublicPageShell>
  );
}
