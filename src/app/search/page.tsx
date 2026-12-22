import type { Metadata } from "next";
import { SiteSearchClient } from "@/components/search/SiteSearchClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Search | ${SITE_CONFIG.productName}`,
  description:
    "Search across all KapnCut subtitle tools, engineering posts, FAQ items, Help guides, languages, and comparisons.",
};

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
