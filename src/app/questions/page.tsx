import type { Metadata } from "next";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { QuestionsDirectoryClient } from "@/components/questions/QuestionsDirectoryClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Questions & Answers | ${SITE_CONFIG.productName}`,
  description:
    "Clear, direct answers about free browser captioning, languages, formats, privacy, and troubleshooting on Kaptions.in.",
  alternates: { canonical: "/questions" },
};

export default function QuestionsPage() {
  return (
    <PublicPageShell
      eyebrow="Quick Answers"
      title="Common Questions Answered Plainly."
      description="Everything you need to know about Kaptions.in — 100% free, browser-only, and unrestricted."
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroLanguageMatrixVisual />}
      primaryCta={{ label: "Open Studio", href: "/app" }}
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
