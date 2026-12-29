import type { Metadata } from "next";
import Link from "next/link";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";
import { FAQ_ITEMS } from "@/content/faq";

export const metadata: Metadata = {
  title: `Frequently Asked Questions | ${SITE_CONFIG.productName}`,
  description:
    "Plain-language answers on browser privacy, supported languages, exports, and free unlimited access on Kaptions.in.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <PublicPageShell
      eyebrow="FAQ"
      title="Answers Before You Start."
      description="Clear answers about browser privacy, supported languages, caption styles, and free downloads."
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={<HeroLanguageMatrixVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <FaqAccordion items={FAQ_ITEMS} />

      <div className="mt-8 flex flex-wrap gap-3 text-[14px]">
        <Link
          href="/help"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Browse Help Centre
        </Link>
        <Link
          href="/troubleshooting"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Troubleshooting
        </Link>
        <Link
          href="/contact"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Contact Us
        </Link>
      </div>
    </PublicPageShell>
  );
}
