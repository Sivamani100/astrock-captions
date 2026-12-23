import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { StyleGalleryClient } from "@/components/templates/StyleGalleryClient";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Caption Styles & 120 ms Pop Animation | ${SITE_CONFIG.productName}`,
  description:
    "Switch Clean outline, yellow Highlight, and 120 ms Pop word scaling driven cleanly on HTML5 Canvas.",
};

export default function StylesFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Works Today"
      title="Deterministic Frame-Synced Canvas Styles."
      description="Test Clean, Highlight, and 120 ms Pop presets live before opening Studio."
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
          { name: "Styles", path: "/features/styles" },
        ])}
      />
      <StyleGalleryClient />
      <div className="mt-6">
        <Link href="/learn" className="text-[14px] text-[var(--color-accent)] underline">
          Read 9:16 Safe-Area &amp; WCAG Contrast Guide →
        </Link>
      </div>
    </PublicPageShell>
  );
}
