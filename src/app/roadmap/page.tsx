import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Public Roadmap | ${SITE_CONFIG.productName}`,
  description:
    "Honest status of what is shipped today versus upcoming features on our roadmap.",
};

const ROADMAP = [
  {
    bucket: "Shipped Today",
    items: [
      "Local ffmpeg.wasm 16 kHz WAV extraction & WORKERFS handling",
      "RMS pause-aware chunking under 30 s with exact sample offsets",
      "Sarvam saaras:v4 transcription in Auto, Telugu, Hindi, Tamil, and English (Roman / Mixed / Native)",
      "Clean, Highlight, and 120 ms Pop pure canvas rendering via requestVideoFrameCallback",
      "Inline word editing, caption split/merge, 1080p burned-in MP4 video export, .srt & .vtt downloads, local /app drafts, and free /tools",
    ],
  },
  {
    bucket: "Planned Next (Coming Soon)",
    items: [
      "4K / 60fps MP4 preset, subtitle translation, and Premiere / DaVinci plugins",
      "Database authentication, cloud project workspaces, and usage minute tracking",
      "Direct YouPI-PG UPI checkout, HMAC webhooks, admin UTR verification, and GST invoices",
      "Additional Indic languages after spot-check verification",
    ],
  },
] as const;

export default function RoadmapPage() {
  return (
    <PublicPageShell
      eyebrow="Roadmap"
      title="What Works Today vs What Comes Next."
      description="We never label planned milestones as live. Here is our transparent development board."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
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
        Want to request a feature or language?{" "}
        <Link href="/feedback" className="text-[var(--color-accent)] underline">
          Share feedback →
        </Link>
      </p>
    </PublicPageShell>
  );
}
