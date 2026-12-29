import type { Metadata } from "next";
import { SiteSearchClient } from "@/components/search/SiteSearchClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = buildPageMetadata({
  title: `Search | ${SITE_CONFIG.productName}`,
  description:
    "Search across all Kaptions subtitle tools, guides, FAQ items, help articles, 23 languages, and comparisons.",
  path: "/search",
  noindex: true,
});

export default function SearchPage() {
  return (
    <PublicPageShell
      eyebrow="Site Search"
      title="Search Guides, Tools & Answers"
      description="Find anything across our Help Centre, free SRT/VTT utilities, blog articles, and language documentation."
    >
      <SiteSearchClient />
    </PublicPageShell>
  );
}
