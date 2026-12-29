import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Combine, Edit3, FileCode, FileText, Repeat } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Free Subtitle Tools | ${SITE_CONFIG.productName}`,
  description:
    "Working browser utilities: SRT to VTT, VTT to SRT, SRT to TXT transcript, SRT Editor, Time Shifter, and SRT Merger.",
  alternates: { canonical: "/tools" },
};

const TOOLS = [
  {
    href: "/tools/srt-to-vtt",
    title: "SRT to WebVTT (.vtt)",
    desc: "Convert comma SRT timecodes into dot-separated WEBVTT files.",
    image: "/asserts/visual-tools.jpg",
    Icon: FileText,
  },
  {
    href: "/tools/vtt-to-srt",
    title: "WebVTT (.vtt) to SRT",
    desc: "Convert HTML5 WEBVTT tracks back to Premiere/Resolve .srt.",
    image: "/asserts/card-indigo.jpg",
    Icon: Repeat,
  },
  {
    href: "/tools/srt-time-shifter",
    title: "SRT Timestamp Shifter",
    desc: "Offset every cue forward or backward by exact seconds safely.",
    image: "/asserts/visual-pipeline.jpg",
    Icon: Clock,
  },
  {
    href: "/tools/srt-to-txt",
    title: "SRT / VTT to Transcript (.txt)",
    desc: "Extract clean text scripts with optional cue timestamps.",
    image: "/asserts/card-emerald.jpg",
    Icon: FileCode,
  },
  {
    href: "/tools/srt-editor",
    title: "Browser SRT Editor",
    desc: "Edit cue timings, add rows, or fix words inline with download.",
    image: "/asserts/visual-languages.jpg",
    Icon: Edit3,
  },
  {
    href: "/tools/srt-merger",
    title: "SRT Subtitle Merger",
    desc: "Combine two SRT files with custom offset & auto renumbering.",
    image: "/asserts/visual-security.jpg",
    Icon: Combine,
  },
] as const;

export default function ToolsIndexPage() {
  return (
    <PublicPageShell
      eyebrow="Free Browser Utilities"
      title="Six Working Subtitle Tools."
      description="Zero uploads, zero account barrier—powered by our tested client-side subtitle engine."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Open Video App", href: "/app" }}
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map(({ href, title, desc, image, Icon }) => (
          <Link
            key={href}
            href={href}
            className="group relative isolate flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[26px] bg-[#0b0b0e] p-6 text-white transition-transform hover:-translate-y-0.5"
          >
            <div aria-hidden="true" className="grain absolute inset-0 -z-10">
              <img src={image} alt="" className="h-full w-full object-cover opacity-75" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/55" />
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/15 backdrop-blur">
              <Icon className="h-5 w-5 text-[#facc15]" />
            </div>

            <div className="mt-6 rounded-[16px] border border-white/15 bg-black/50 p-4 backdrop-blur-md">
              <h2 className="heading text-[20px] text-white">{title}</h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/80">{desc}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#93c5fd] group-hover:underline">
                Open Tool <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </PublicPageShell>
  );
}
