import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Timing Benchmarks & Test Methodology | ${SITE_CONFIG.productName}`,
  description:
    "How KapnCut tests caption drift on 5-minute timelines, delayed audio alignment, and millisecond SRT formatting—plus honest WER disclosure.",
};

const OBSERVED_TESTS = [
  {
    check: "5-minute continuous PCM chunk offset accuracy (chunkWavBuffer)",
    method: "Vitest unit test across synthetic 300-second 16 kHz mono buffer measuring sample-count cumulative drift.",
    observed: "Passes in automated suite with zero cumulative offset drift across all chunks.",
  },
  {
    check: "Delayed audio stream alignment (+2 s video-before-audio MP4 fixture)",
    method: "Playwright Chromium test uploading audio_delayed_2s.mp4 through WORKERFS ffmpeg.wasm extraction -> SRT/VTT export.",
    observed: "Passes cleanly in Chromium; leading delay probed & padded cleanly from t = 0.",
  },
  {
    check: "Millisecond carry rounding near 1000 ms & > 1 hour cues",
    method: "Vitest formatter bounds check on 1.9996 s -> 00:00:02,000 and > 3600 s -> 01:01:01,250.",
    observed: "Passes cleanly for both UTF-8 .srt and .vtt generators.",
  },
  {
    check: "Human Word-Error-Rate (WER) corpus across noisy street/studio speech",
    method: "Double-blind multi-speaker reference transcript scoring on live Telugu, Hindi, Tamil & English speech.",
    observed: "[NEEDS INPUT: Formal multi-clip human WER benchmark dataset not yet published — we refuse to invent an accuracy percentage.]",
  },
] as const;

export default function BenchmarksPage() {
  return (
    <PublicPageShell
      eyebrow="Verification & Proof"
      title="Caption Sync & Accuracy Method Report."
      description="Honest distinction between automated sync benchmarks we verified directly in code and human transcription WER evaluations we have not claimed."
      heroImage="/asserts/visual-pipeline.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Benchmarks", path: "/benchmarks" },
        ])}
      />

      <div className="space-y-6">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Where Automatic Captions Still Make Mistakes
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Speech recognition accuracy degrades with heavy background music,
            overlapping speakers, whispered audio, or rare regional slang. Adding
            up to 50 proper nouns in Studio Keyterms helps, and every word chip in{" "}
            <Link href="/app" className="text-[var(--color-accent)] underline">
              KapnCut App
            </Link>{" "}
            remains inline-editable without disturbing surrounding timestamps.
          </p>
        </section>

        <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
                <th className="px-6 py-4 font-semibold">Check</th>
                <th className="px-6 py-4 font-semibold">Method</th>
                <th className="px-6 py-4 font-semibold">Observed Status (22 Dec 2026)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
              {OBSERVED_TESTS.map((row) => (
                <tr key={row.check}>
                  <td className="px-6 py-4 font-medium text-[var(--color-fg)]">{row.check}</td>
                  <td className="px-6 py-4">{row.method}</td>
                  <td className="px-6 py-4">{row.observed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PublicPageShell>
  );
}
