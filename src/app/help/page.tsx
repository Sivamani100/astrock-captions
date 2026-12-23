import type { Metadata } from "next";
import Link from "next/link";
import { HelpSearchClient } from "@/components/help/HelpSearchClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSafeAreaVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Help Centre | ${SITE_CONFIG.productName}`,
  description:
    "Search guides for uploading video, editing captions, exporting SRT/VTT, billing status, and browser privacy.",
};

export default function HelpPage() {
  return (
    <PublicPageShell
      eyebrow="Help Centre"
      title="Search Guides & Workflow Docs."
      description="Clear instructions for uploading media, fixing word timing, choosing Roman/Mixed/Native script modes, and exporting subtitles."
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroSafeAreaVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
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
          Check System Status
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
