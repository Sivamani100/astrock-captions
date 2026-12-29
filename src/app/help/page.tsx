import type { Metadata } from "next";
import Link from "next/link";
import { HelpSearchClient } from "@/components/help/HelpSearchClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSafeAreaVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Help Centre | ${SITE_CONFIG.productName}`,
  description:
    "Guides for adding captions, editing words, exporting MP4/SRT/VTT, and keeping projects in your browser on Kaptions.in.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return (
    <PublicPageShell
      eyebrow="Help Centre"
      title="Simple Guides & Help."
      description="Step-by-step instructions for uploading video, styling captions, editing words, and exporting files."
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroSafeAreaVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <HelpSearchClient />

      <div className="mt-10 flex flex-wrap gap-3 text-[14px]">
        <Link
          href="/troubleshooting"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Troubleshooting Fixes
        </Link>
        <Link
          href="/status"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          System Status
        </Link>
        <Link
          href="/contact"
          className="rounded-[14px] bg-[#0568fd] px-4 py-2.5 font-medium text-white hover:opacity-90"
        >
          Contact Support
        </Link>
      </div>
    </PublicPageShell>
  );
}
