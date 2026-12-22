import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Accessibility Statement | ${SITE_CONFIG.productName}`,
  description:
    "WCAG 2.2 AA accessibility targets, keyboard support, reduced motion, and subtitle design.",
};

export default function AccessibilityPage() {
  return (
    <PublicPageShell
      eyebrow="Accessibility"
      title="Accessibility Statement"
      description={`Our commitment to WCAG 2.2 AA compliance across public pages and ${SITE_CONFIG.productName} Studio.`}
    >
      <DraftLegalBanner extraNote="Accessibility compliance has been internally audited; third-party audit report not yet commissioned." />

      <article className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Implemented Standards
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Semantic landmarks, labelled form inputs, and visible focus rings.</li>
            <li>
              Full <code className="font-mono">prefers-reduced-motion</code> rules disabling
              pulsing and scale animations in Studio previews and marketing cards.
            </li>
            <li>
              Telugu, Devanagari, Tamil, and Latin webfonts bundled locally so captions
              remain legible across scripts.
            </li>
            <li>
              WebVTT (.vtt) and SubRip (.srt) exports designed for screen-reader and
              player accessibility compliance.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Report an Accessibility Barrier
          </h2>
          <p>
            If any keyboard trap, contrast issue, or assistive-tech conflict blocks
            you, notify us via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              Contact
            </Link>{" "}
            so we can prioritize a fix.
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
