import type { Metadata } from "next";
import { BrandLogoMark } from "@/components/site/SiteHeader";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Press & Brand Kit | ${SITE_CONFIG.productName}`,
  description: `Official product summary, typography, colors, and approved brand assets for ${SITE_CONFIG.productName} by ${SITE_CONFIG.companyName}.`,
};

export default function PressPage() {
  return (
    <PublicPageShell
      eyebrow="Press & Brand Kit"
      title={`${SITE_CONFIG.productName} by ${SITE_CONFIG.companyName}`}
      description="Product facts, approved colors, and typography reference without invented metrics."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <div className="flex items-center gap-3 text-[var(--color-fg)]">
            <BrandLogoMark className="h-10 w-10" />
            <span className="heading text-[28px] tracking-[-0.04em]">
              {SITE_CONFIG.productName}
            </span>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            One-line description: Browser-first AI video caption engine that
            extracts 16 kHz audio locally via FFmpeg WebAssembly, generates
            word-timed captions in Telugu, Hindi, Tamil, and English, and exports
            UTF-8 SRT and WebVTT.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            Design Tokens &amp; Typography
          </h2>
          <ul className="mt-3 space-y-2 text-[14px] text-[var(--color-fg-muted)]">
            <li>· Primary Accent: <code className="font-mono">#0568fd</code> (Highlight yellow: <code className="font-mono">#facc15</code>)</li>
            <li>· Surfaces: <code className="font-mono">#fcfcfc</code> light background, <code className="font-mono">#f4f3f1</code> card, <code className="font-mono">#0b0b0b</code> ink</li>
            <li>· Fonts: Bricolage Grotesque + Inter Tight + Noto Sans Indic</li>
            <li>· Contact: {SITE_CONFIG.needsInput.supportEmail}</li>
          </ul>
        </section>
      </div>
    </PublicPageShell>
  );
}
