import type { Metadata } from "next";
import { BlogListClient } from "@/components/blog/BlogListClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Guides & Blog | ${SITE_CONFIG.productName}`,
  description:
    "Clear creator guides on browser-only captioning, Telugu/Hindi/Tamil scripts, and subtitle exports on Kaptions.in.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  return (
    <PublicPageShell
      eyebrow="Guides"
      title="Creator Guides & Tips."
      description="Practical tips for adding clean, synced captions directly in your browser."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
    >
      <BlogListClient />
    </PublicPageShell>
  );
}
