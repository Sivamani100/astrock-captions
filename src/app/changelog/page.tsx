import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Changelog | ${SITE_CONFIG.productName}`,
  description:
    "Verified engineering releases for the Video Caption Engine, free subtitle tools, and SaaS pages.",
};

const RELEASES = [
  {
    date: "22 December 2026",
    version: "v1.2 · SaaS Experience & Free Subtitle Tools",
    notes: [
      "Added native WebVTT (.vtt) download and local browser draft saving (/app) directly in Studio.",
      "Launched standalone browser subtitle utilities: /tools/srt-to-vtt and /tools/srt-time-shifter.",
      "Expanded marketing pages, Help Centre live search, DPDP-aware legal drafts, and live /status check.",
    ],
  },
  {
    date: "21 December 2026",
    version: "v1.1 · Concat-Inspired Landing Page & Multi-Script Typography",
    notes: [
      "Built the public landing page pairing Bricolage Grotesque display headlines with custom visual gradients.",
      "Added interactive script previews showing Roman, Mixed, and Native Telugu/Hindi/Tamil examples.",
    ],
  },
  {
    date: "20 December 2026",
    version: "v1.0 · Core Word-Timed Video Caption Engine",
    notes: [
      "Launched local WORKERFS ffmpeg.wasm extraction (16 kHz mono PCM WAV) inside a dedicated Web Worker.",
      "Added RMS quiet-window chunking under 30 s, Sarvam saaras:v4 integration with retry caching, and pure canvas rendering with Clean, Highlight, and 120 ms Pop styles.",
      "Shipped inline word editing, caption split/merge, UTF-8 SRT export, and 40+ unit tests.",
    ],
  },
] as const;

export default function ChangelogPage() {
  return (
    <PublicPageShell
      eyebrow="Releases"
      title="Changelog"
      description="Recorded engineering milestones that are live and tested in this repository."
    >
      <div className="space-y-4">
        {RELEASES.map((rel) => (
          <section
            key={rel.version}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {rel.date}
            </p>
            <h2 className="heading mt-2 text-[22px] text-[var(--color-fg)]">
              {rel.version}
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-[var(--color-fg-muted)]">
              {rel.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PublicPageShell>
  );
}
