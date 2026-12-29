import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Changelog | ${SITE_CONFIG.productName}`,
  description:
    "Product updates for Kaptions (Kaptions.in).",
  alternates: { canonical: "/changelog" },
};

const RELEASES = [
  {
    date: "29 December 2026",
    version: "Kaptions.in · 100% Free & Browser-Only",
    notes: [
      "Launched Kaptions on Kaptions.in with completely free, unrestricted access.",
      "Removed sign-up walls, cloud storage, and pricing tiers — all videos and saved projects stay directly in your browser.",
      "Simplified controls across Studio for effortless captioning, styling, and MP4/SRT/VTT exports.",
    ],
  },
  {
    date: "22 December 2026",
    version: "Studio Styles, MP4 Export & Subtitle Tools",
    notes: [
      "Added over 80 caption templates with live canvas preview and free MP4 video export.",
      "Launched six free browser subtitle tools: SRT to VTT, VTT to SRT, Time Shifter, SRT to TXT, SRT Editor, and Merger.",
    ],
  },
] as const;

export default function ChangelogPage() {
  return (
    <PublicPageShell
      eyebrow="Updates"
      title="Changelog"
      description="Recent updates to Kaptions Studio and browser subtitle tools."
    >
      <div className="space-y-4">
        {RELEASES.map((rel) => (
          <section
            key={rel.version}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
          >
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {rel.date}
            </p>
            <h2 className="heading mt-2 text-[22px] text-[var(--color-fg)]">
              {rel.version}
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-[var(--color-fg-muted)]">
              {rel.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PublicPageShell>
  );
}
