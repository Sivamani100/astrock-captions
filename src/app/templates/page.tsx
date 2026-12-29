import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { StyleGalleryClient } from "@/components/templates/StyleGalleryClient";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Caption Style Gallery | ${SITE_CONFIG.productName}`,
  description:
    "Try 120 clean, modern animated caption styles live in your browser across Telugu, Hindi, Tamil, and English on Kaptions.in.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <PublicPageShell
      eyebrow="Style Gallery"
      title="Test Every Caption Style Live."
      description="Preview 120 clean, modern, and kinetic caption looks across Telugu, Hindi, Tamil, and English."
      heroImage="/asserts/card-emerald.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Kaptions Studio", href: "/app" }}
    >
      <StyleGalleryClient />
    </PublicPageShell>
  );
}
