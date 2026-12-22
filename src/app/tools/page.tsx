import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Combine, Edit3, FileCode, FileText, Repeat } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free Subtitle Tools | ${SITE_CONFIG.productName}`,
  description:
    "Working browser utilities: SRT to VTT, VTT to SRT, SRT to TXT transcript, SRT Editor, Time Shifter, and SRT Merger.",
};

const TOOLS = [
  {
    href: "/tools/srt-to-vtt",
    title: "SRT to WebVTT (.vtt)",
    desc: "Convert comma SRT timecodes into dot-separated WEBVTT files.",
    Icon: FileText,
  },
  {
    href: "/tools/vtt-to-srt",
    title: "WebVTT (.vtt) to SRT",
    desc: "Convert HTML5 WEBVTT tracks back to Premiere/Resolve .srt.",
    Icon: Repeat,
  },
  {
    href: "/tools/srt-time-shifter",
    title: "SRT Timestamp Shifter",
    desc: "Offset every cue forward or backward by exact seconds safely.",
    Icon: Clock,
  },
  {
    href: "/tools/srt-to-txt",
    title: "SRT / VTT to Transcript (.txt)",
    desc: "Extract clean text scripts with optional cue timestamps.",
    Icon: FileCode,
  },
  {
    href: "/tools/srt-editor",
    title: "Browser SRT Editor",
    desc: "Edit cue timings, add rows, or fix words inline with download.",
    Icon: Edit3,
  },
  {
    href: "/tools/srt-merger",
    title: "SRT Subtitle Merger",
    desc: "Combine two SRT files with custom offset & auto renumbering.",
    Icon: Combine,
  },
] as const;

export default function ToolsIndexPage() {
  return (
    <PublicPageShell
      eyebrow="Free Browser Utilities"
      title="Six Working Subtitle Tools."
      description="Zero uploads, zero account barrier—powered by our tested client-side subtitle engine."
      primaryCta={{ label: "Need Auto Video Captions? Open Studio", href: "/studio" }}
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map(({ href, title, desc, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors hover:bg-[var(--color-card-hover)]"
          >
            <div>
              <Icon className="h-6 w-6 text-[var(--color-accent)]" />
              <h2 className="heading mt-4 text-[21px] text-[var(--color-fg)]">{title}</h2>
              <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">{desc}</p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--color-accent)]">
              Open Tool <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
