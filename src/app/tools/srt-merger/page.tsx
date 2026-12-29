import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SrtMergerTool } from "@/components/tools/SubtitleMultiTools";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free SRT Subtitle Merger | ${SITE_CONFIG.productName}`,
  description:
    "Merge two SubRip (.srt) files sequentially with automatic offset adjustment and renumbering.",
  alternates: { canonical: "/tools/srt-merger" },
};

export default function SrtMergerPage() {
  return (
    <PublicPageShell
      eyebrow="Free Utility"
      title="SRT Subtitle Merger"
      description="Combine Part 1 and Part 2 subtitle tracks in order, optionally shifting Part 2 by exact seconds."
    >
      <SrtMergerTool />
    </PublicPageShell>
  );
}
