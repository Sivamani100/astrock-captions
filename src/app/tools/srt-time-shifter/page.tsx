import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SrtTimeShifterTool } from "@/components/tools/SrtTimeShifterTool";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free SRT Timestamp Shifter | ${SITE_CONFIG.productName}`,
  description:
    "Shift SubRip .srt subtitle cue start and end timings earlier or later by exact seconds.",
  alternates: { canonical: "/tools/srt-time-shifter" },
};

export default function SrtTimeShifterPage() {
  return (
    <PublicPageShell
      eyebrow="Free Utility"
      title="SRT Timestamp Shifter"
      description="Added or trimmed an intro clip? Enter a positive or negative second offset to realign every cue cleanly."
    >
      <SrtTimeShifterTool />
    </PublicPageShell>
  );
}
