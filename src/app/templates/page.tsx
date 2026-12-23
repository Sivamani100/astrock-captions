import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { StyleGalleryClient } from "@/components/templates/StyleGalleryClient";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Caption Style Gallery | ${SITE_CONFIG.productName}`,
  description:
    "Interactive preview of Clean, Highlight, and 120 ms Pop canvas presets with vertical placement and Indian language script rendering.",
};

export default function TemplatesPage() {
  return (
    <PublicPageShell
      eyebrow="Style Gallery"
      title="Test Every Canvas Preset Live."
      description="Try Clean outline, Highlight yellow tracking, and 120 ms Pop animation across Telugu, Hindi, Tamil, and English scripts."
      heroImage="/asserts/card-emerald.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open KapnCut App", href: "/app" }}
    >
      <StyleGalleryClient />
    </PublicPageShell>
  );
}
