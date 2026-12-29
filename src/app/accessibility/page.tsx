import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Accessibility | ${SITE_CONFIG.productName}`,
  description:
    "Keyboard navigation, reduced motion support, and readable subtitle exports on Kaptions.in.",
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return (
    <PublicPageShell
      eyebrow="Accessibility"
      title="Accessibility Statement"
      description={`Readable captions, keyboard shortcuts, and clear contrast across ${SITE_CONFIG.productName} (${SITE_CONFIG.domain}).`}
    >
      <DraftLegalBanner />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Built for Accessible Video
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Clear headings, labelled controls, and keyboard playback shortcuts in Studio.</li>
            <li>Respects reduced-motion preferences across previews and templates.</li>
            <li>Built-in Telugu, Devanagari, Tamil, and Latin fonts for crisp script legibility.</li>
            <li>Exports clean WebVTT (.vtt) and SubRip (.srt) subtitles for screen readers and players.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Need Help?
          </h2>
          <p>
            If anything on Kaptions.in is hard to navigate, let us know via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Contact
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
