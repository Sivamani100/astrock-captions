import type { Metadata } from "next";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { QuestionsDirectoryClient } from "@/components/questions/QuestionsDirectoryClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `100 Caption & Subtitle Questions Answered | ${SITE_CONFIG.productName}`,
  description:
    "Direct 40–60 word factual answers across how-to, languages, formats, comparisons, pricing, security, DPDP compliance, and troubleshooting.",
};

export default function QuestionsPage() {
  return (
    <PublicPageShell
      eyebrow="AEO Answer Index"
      title="100 Questions Answered Plainly."
      description="Concise, direct answers across how-to workflows, comparisons, Telugu/Hindi/Tamil scripts, pricing, SRT/VTT formats, and privacy compliance."
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroLanguageMatrixVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Questions", path: "/questions" },
        ])}
      />
      <QuestionsDirectoryClient />
    </PublicPageShell>
  );
}
