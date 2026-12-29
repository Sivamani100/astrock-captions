import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SrtToTxtTool } from "@/components/tools/SubtitleMultiTools";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free SRT / VTT to Plain Transcript (.txt) | ${SITE_CONFIG.productName}`,
  description:
    "Extract clean readable text scripts or timestamped transcripts from SRT and WebVTT files in browser.",
  alternates: { canonical: "/tools/srt-to-txt" },
};

export default function SrtToTxtPage() {
  return (
    <PublicPageShell
      eyebrow="Free Utility"
      title="SRT / VTT to Plain Text (.txt)"
      description="Strip cue numbers and timecodes cleanly to repurpose subtitles into scripts, show notes, or summaries."
    >
      <SrtToTxtTool />
    </PublicPageShell>
  );
}
