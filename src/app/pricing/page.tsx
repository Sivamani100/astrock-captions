import type { Metadata } from "next";
import { PricingSection } from "@/components/pricing/PricingSection";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Plans & Pricing | ${SITE_CONFIG.productName}`,
  description:
    "Start free with 2 caption minutes forever, try Feel It (₹15 once) or Week Pass (₹69), or pick Editor, Editor Pro, and Editor MAX with direct YouPI-PG UPI checkout.",
};

export default function PricingPage() {
  return (
    <PublicPageShell
      eyebrow="Plans"
      title="Choose a plan that fits how you create. Cancel anytime."
      description="Start free — 2 caption minutes, yours forever. Upgrade with ₹15 Feel It, ₹69 Week Pass, or flexible monthly/yearly plans via direct YouPI-PG UPI settlement."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Start free — 2 min forever", href: "/app" }}
      secondaryCta={{ label: "Try Free Subtitle Tools", href: "/tools" }}
    >
      <PricingSection />
    </PublicPageShell>
  );
}
