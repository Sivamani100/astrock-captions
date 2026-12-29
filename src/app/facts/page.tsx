import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, buildSoftwareJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import {
  BRAND_ENTITY_SUMMARY,
  buildPageMetadata,
  SITE_CONFIG,
} from "@/config/site";

export const metadata: Metadata = buildPageMetadata({
  title: `Product Overview | ${SITE_CONFIG.productName} (${SITE_CONFIG.domain})`,
  description:
    "Kaptions (kaptions.in) product fact sheet: verified capabilities covering 23 supported languages, 120 styles, 36 fonts, browser-only storage, and $0 unlimited exports.",
  path: "/facts",
});

const FACT_ROWS = [
  { label: "Product & Domain", value: `${SITE_CONFIG.productName} (https://kaptions.in)` },
  { label: "Overview", value: BRAND_ENTITY_SUMMARY },
  { label: "Cost & Pricing", value: "100% free — no pricing tiers, no subscriptions, no trials, and no hidden fees." },
  { label: "Restrictions", value: "None — no sign-up wall, no watermarks, no file size cap, and no duration cap." },
  { label: "Supported Videos", value: "MP4 (.mp4), QuickTime (.mov), and WebM (.webm) with spoken audio across portrait, wide, and square formats." },
  { label: "Languages", value: "Auto-detect plus 23 languages: English and 22 Indian languages (Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili, and Dogri)." },
  { label: "Script Styles", value: "Roman (English letters), Mixed (native + English), and Native script, plus up to 50 custom words." },
  { label: "Caption Styles", value: "120 curated templates across 8 categories, 36 curated fonts backed by 13 Indic Noto fonts, and 15 animations." },
  { label: "Exports", value: "Captioned MP4 videos (HD 1080p or 720p), SubRip (.srt), WebVTT (.vtt), and Plain Text (.txt) — always watermark-free." },
  { label: "Saving & Privacy", value: "Browser-only. Your videos and auto-saved project drafts stay on your device with zero cloud saving." },
  { label: "AI Training", value: "Kaptions does not train AI models on your videos, audio, or captions." },
  { label: "Last Updated", value: SITE_CONFIG.lastUpdated },
] as const;

export default function CanonicalFactsPage() {
  return (
    <PublicPageShell
      eyebrow="Product Overview"
      title={`${SITE_CONFIG.productName} Overview`}
      description="Everything Kaptions.in offers — simple, browser-only, and completely free."
      heroImage="/asserts/visual-security.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <JsonLd data={buildSoftwareJsonLd()} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Overview", path: "/facts" },
        ])}
      />

      <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
        <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
          <tbody className="divide-y divide-[var(--color-line)]">
            {FACT_ROWS.map((row) => (
              <tr key={row.label}>
                <th className="w-56 px-6 py-4 align-top font-semibold text-[var(--color-fg)]">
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
          Browse Q&amp;A
        </Link>
        <Link href="/how-it-works" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium text-[var(--color-fg)]">
          How It Works
        </Link>
        <Link href="/app" className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 font-medium text-[var(--color-fg)]">
          Open Studio
        </Link>
      </div>
    </PublicPageShell>
  );
}
