import type { Metadata } from "next";
import { BlogListClient } from "@/components/blog/BlogListClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Blog & Engineering Notes | ${SITE_CONFIG.productName}`,
  description:
    "Articles and editorial plans on browser FFmpeg sync, Indic code-mixed captions, DPDP privacy, and subtitle workflows.",
};

export default function BlogIndexPage() {
  return (
    <PublicPageShell
      eyebrow="Journal"
      title="Sync Engineering & Creator Guides."
      description="Complete engineering notes plus editorial topics clearly tagged so nothing is filled with placeholder prose."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
    >
      <BlogListClient />
    </PublicPageShell>
  );
}
