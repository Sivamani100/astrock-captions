import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SrtToVttTool } from "@/components/tools/SrtToVttTool";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free SRT to VTT Converter | ${SITE_CONFIG.productName}`,
  description:
    "Convert SubRip .srt subtitles to WebVTT (.vtt) instantly in your browser.",
  alternates: { canonical: "/tools/srt-to-vtt" },
};

export default function SrtToVttPage() {
  return (
    <PublicPageShell
      eyebrow="Free Utility"
      title="SRT to WebVTT (.vtt) Converter"
      description="Paste SRT text or load an .srt file from disk to convert commas to decimal points and export valid WEBVTT locally."
    >
      <SrtToVttTool />
    </PublicPageShell>
  );
}
