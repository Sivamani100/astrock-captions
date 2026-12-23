import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import {
  AUDIO_SAMPLE_RATE,
  CHUNK_MAX_SECONDS,
  CHUNK_MIN_SECONDS,
  CHUNK_RMS_WINDOW_MS,
  MAX_FILE_SIZE_BYTES,
  MAX_TRANSCRIBE_CONCURRENCY,
  MAX_VIDEO_DURATION_SECONDS,
} from "@/config/limits";
import { SITE_CONFIG } from "@/config/site";

const MAX_FILE_SIZE_MB = Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024));
const MAX_VIDEO_DURATION_MINUTES = Math.round(MAX_VIDEO_DURATION_SECONDS / 60);

export const metadata: Metadata = {
  title: `How It Works | ${SITE_CONFIG.productName}`,
  description:
    "See how local FFmpeg audio extraction, RMS pause chunking, Sarvam Saaras v4 transcription, word timing merge, and canvas sync work end to end.",
};

const STAGES = [
  {
    num: "01",
    title: "Container & Stream Validation",
    timing: "< 1 s",
    details: [
      `Accepts MP4, MOV, and WebM up to ${MAX_FILE_SIZE_MB} MB and ${MAX_VIDEO_DURATION_MINUTES} minutes.`,
      "Detects portrait 9:16, landscape 16:9, square, and smartphone container rotation metadata.",
      "Verifies an audio track exists before spinning up ffmpeg.wasm.",
    ],
  },
  {
    num: "02",
    title: "Local 16 kHz Mono WAV Extraction",
    timing: "Browser Web Worker",
    details: [
      `Mounts video via WORKERFS so huge files never duplicate RAM, extracting ${AUDIO_SAMPLE_RATE} Hz mono 16-bit PCM WAV.`,
      "Preserves delayed audio stream alignment relative to t = 0 and releases virtual FS handles immediately after.",
      "Your video file never leaves your browser tab.",
    ],
  },
  {
    num: "03",
    title: "Pause-Aware Chunking Under 30 s",
    timing: "Instant PCM Scan",
    details: [
      `Scans ${CHUNK_RMS_WINDOW_MS} ms RMS energy inside each ${CHUNK_MIN_SECONDS}–${CHUNK_MAX_SECONDS} s window and cuts at the quietest pause.`,
      "Calculates exact chunk offsets from raw PCM sample counts instead of rounded seconds.",
      "Guarantees zero gaps and zero overlaps across the entire audio timeline.",
    ],
  },
  {
    num: "04",
    title: "Speech-to-Text With Keyterms",
    timing: `Up to ${MAX_TRANSCRIBE_CONCURRENCY} parallel chunks`,
    details: [
      "Sends ephemeral < 30 s WAV slices to Sarvam saaras:v4 with word-level timestamps.",
      "Supports Auto, Telugu, Hindi, Tamil, and English across Roman, Mixed, and Native script modes.",
      "Caches successful chunks in memory so retrying failed chunks skips already-finished parts.",
    ],
  },
  {
    num: "05",
    title: "Word Timing Merge & Caption Grouping",
    timing: "< 50 ms",
    details: [
      "Adds exact chunk.offset to each word start/end and clamps words inside 0 <= start < end <= duration.",
      "Resolves tiny boundary overlaps cleanly while keeping Word[] as the single source of truth.",
      "Groups lines by configurable max words, character width, pause threshold (0.5 s), sentence punctuation, and max duration (3 s).",
    ],
  },
  {
    num: "06",
    title: "Synced Canvas Editing & Export",
    timing: "60 FPS Frame Sync",
    details: [
      "Uses requestVideoFrameCallback (with requestAnimationFrame fallback) + binary search for zero-drift rendering.",
      "Switch Clean, Highlight, or Pop (1.15× over 120 ms), edit word spellings, split/merge cues, save drafts to /app, and export UTF-8 .srt or .vtt.",
    ],
  },
] as const;

export default function HowItWorksPage() {
  return (
    <PublicPageShell
      eyebrow="Pipeline Architecture"
      title="Six Deterministic Stages From Video to Word Captions."
      description="Every second of sync comes from uncompressed PCM sample offsets, pause-window splitting, and frame-driven canvas rendering."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Try it in App", href: "/app" }}
      secondaryCta={{ label: "Read Security Specs", href: "/security" }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {STAGES.map((stage) => (
          <section
            key={stage.num}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#0568fd]/12 px-3 py-1 font-mono text-[12px] font-semibold text-[#0568fd]">
                STAGE {stage.num}
              </span>
              <span className="text-[12px] font-medium text-[var(--color-fg-subtle)]">
                {stage.timing}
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
            Curious about data flow &amp; third-party processing?
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
            Read the exact network, memory, and API key boundary documentation.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/security"
            className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Security &amp; Data Handling
          </Link>
          <Link
            href="/app"
            className="rounded-[14px] bg-[#0568fd] px-4 py-2.5 text-[14px] font-medium text-white hover:opacity-90"
          >
            Launch App
          </Link>
        </div>
      </section>
    </PublicPageShell>
  );
}
