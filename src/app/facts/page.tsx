import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, buildSoftwareJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import {
  AUDIO_SAMPLE_RATE,
  CHUNK_HARD_LIMIT_SECONDS,
  CHUNK_MAX_SECONDS,
  CHUNK_MIN_SECONDS,
  MAX_FILE_SIZE_BYTES,
  MAX_KEYTERMS,
  MAX_VIDEO_DURATION_SECONDS,
} from "@/config/limits";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Canonical Product Facts | ${SITE_CONFIG.productName} (${SITE_CONFIG.domain})`,
  description:
    "Single verified fact sheet covering what KapnCut does, working languages, technical file limits, export formats, pricing, and data retention.",
};

const FACT_ROWS = [
  { label: "Product & Domain", value: `${SITE_CONFIG.productName} (https://${SITE_CONFIG.domain}) by ${SITE_CONFIG.companyName}` },
  { label: "Brand / Trademark Status", value: SITE_CONFIG.needsInput.productName },
  { label: "What It Does Today", value: "Extracts 16 kHz mono WAV locally in the browser using FFmpeg WebAssembly, splits at pauses under 30 s, generates word-timed captions via Sarvam saaras:v4, previews Clean/Highlight/Pop styles on HTML5 Canvas, lets users edit words inline, and downloads UTF-8 .srt and .vtt files." },
  { label: "Accepted Upload Containers", value: "MP4 (.mp4), QuickTime (.mov), WebM (.webm) with an audio stream (9:16 portrait, 16:9 landscape, square, and container-rotated mobile videos supported)." },
  { label: "Current Size & Length Limits", value: `${Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB max file size · ${Math.round(MAX_VIDEO_DURATION_SECONDS / 60)} minutes max video duration.` },
  { label: "Chunking & Extraction Specs", value: `${AUDIO_SAMPLE_RATE} Hz mono 16-bit PCM WAV via WORKERFS · ${CHUNK_MIN_SECONDS}–${CHUNK_MAX_SECONDS} s quietest RMS pause cuts (< ${CHUNK_HARD_LIMIT_SECONDS} s hard API limit).` },
  { label: "Languages That Work Today", value: "Auto (unknown), Telugu (te-IN), Hindi (hi-IN), Tamil (ta-IN), English (en-IN)." },
  { label: "Script Modes", value: "Roman (translit, default), Mixed (codemix), Native (transcribe) + up to " + MAX_KEYTERMS + " custom keyterms." },
  { label: "Exports Available Today", value: "1080p/720p H.264 MP4 with burned-in animated captions, UTF-8 SubRip (.srt), and WebVTT (.vtt), zero watermark." },
  { label: "Planned / Not Shipped Yet", value: "4K MP4 export, subtitle translation, Premiere/Resolve plugins, and custom font file uploads (Coming soon)." },
  { label: "Current Pricing", value: "Free (₹0 / 2 min forever), Feel It (₹1 once), Week Pass (₹69), Editor (₹299/mo), Editor Pro (₹469/mo), Editor MAX (₹969/mo), Auto Trim +120 min (₹49) — direct UPI via YouPI-PG." },
  { label: "Video & Data Retention", value: "Raw videos never upload to KapnCut servers (0 days server video storage today). Only <30 s audio chunks hit /api/transcribe -> Sarvam AI without disk storage. Saved account captions, usage logs & tickets live under RLS in Supabase (eu-west-1)." },
  { label: "Model Training", value: `${SITE_CONFIG.companyName} does not train AI models on your videos, audio, or captions.` },
  { label: "Last Updated", value: SITE_CONFIG.lastUpdated },
] as const;

export default function CanonicalFactsPage() {
  return (
    <PublicPageShell
      eyebrow="Canonical Product Facts"
      title={`${SITE_CONFIG.productName} Fact Sheet`}
      description="Authoritative specs, limits, supported languages, and data handling practices maintained on one reference URL."
      heroImage="/asserts/visual-security.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
    >
      <JsonLd data={buildSoftwareJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Facts", path: "/facts" },
        ])}
      />

      <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
        <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
          <tbody className="divide-y divide-[var(--color-line)]">
            {FACT_ROWS.map((row) => (
              <tr key={row.label}>
                <th className="w-60 px-6 py-4 align-top font-semibold text-[var(--color-fg)]">
                  {row.label}
                </th>
                <td className="px-6 py-4 leading-relaxed text-[var(--color-fg-muted)]">
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 text-[14px]">
        <Link href="/questions" className="rounded-[12px] bg-[#0568fd] px-4 py-2 font-medium text-white">
          Browse 100-Question AEO Map
        </Link>
        <Link href="/benchmarks" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium text-[var(--color-fg)]">
          Timing &amp; Benchmark Methodology
        </Link>
        <Link href="/app" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium text-[var(--color-fg)]">
          Open App
        </Link>
      </div>
    </PublicPageShell>
  );
}
