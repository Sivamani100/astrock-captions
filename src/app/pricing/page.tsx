import type { Metadata } from "next";
import { PricingSection } from "@/components/pricing/PricingSection";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Pricing | ${SITE_CONFIG.productName}`,
  description:
    "Use Browser Studio for free today with zero watermarks on SRT and WebVTT exports. Review planned Creator Cloud and Razorpay INR/USD billing details.",
};

export default function PricingPage() {
  return (
    <PublicPageShell
      eyebrow="Transparent Pricing"
      title="Free Browser Studio Today. Clear Plans Next."
      description="Zero watermarks on .srt and .vtt exports in Browser Studio right now. Paid cloud plans will go live once Razorpay merchant pricing is finalized."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Start Free in App", href: "/app" }}
      secondaryCta={{ label: "Try Free Subtitle Tools", href: "/tools" }}
    >
      <PricingSection />
    </PublicPageShell>
  );
}
