import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SrtEditorTool } from "@/components/tools/SubtitleMultiTools";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free Browser SRT Editor | ${SITE_CONFIG.productName}`,
  description:
    "Edit SRT cue timestamps and lines right in your browser without desktop subtitle software.",
  alternates: { canonical: "/tools/srt-editor" },
};

export default function SrtEditorPage() {
  return (
    <PublicPageShell
      eyebrow="Free Utility"
      title="Browser SRT Subtitle Editor"
      description="Import any .srt file, tweak cue start/end seconds or fix spelling inline, and export clean UTF-8 .srt."
    >
      <SrtEditorTool />
    </PublicPageShell>
  );
}
