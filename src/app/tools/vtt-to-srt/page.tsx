import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { VttToSrtTool } from "@/components/tools/SubtitleMultiTools";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free WebVTT (.vtt) to SRT Converter | ${SITE_CONFIG.productName}`,
  description:
    "Convert WebVTT (.vtt) subtitle files back to numbered UTF-8 .srt in seconds inside your browser.",
  alternates: { canonical: "/tools/vtt-to-srt" },
};

export default function VttToSrtPage() {
  return (
    <PublicPageShell
      eyebrow="Free Utility"
      title="VTT to SRT Converter"
      description="Paste WebVTT subtitles or upload a .vtt track to convert decimal timestamps into standard SubRip .srt blocks locally."
    >
      <VttToSrtTool />
    </PublicPageShell>
  );
}
