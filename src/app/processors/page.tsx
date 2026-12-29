import type { Metadata } from "next";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Data Flow | ${SITE_CONFIG.productName}`,
  description:
    "Clear summary of how Kaptions.in processes videos locally and handles speech-to-text audio.",
  alternates: { canonical: "/processors" },
};

const DATA_FLOW = [
  {
    step: "Video & Preview",
    where: "Your Browser Only",
    purpose: "Reads your video, renders captions, and exports MP4/SRT/VTT/TXT files locally",
    storage: "Never uploaded or stored on servers",
  },
  {
    step: "Saved Project Drafts",
    where: "Your Browser Only",
    purpose: "Remembers your edited caption projects and favorite templates on your device",
    storage: "Local browser storage only (no cloud database)",
  },
  {
    step: "Speech Recognition",
    where: "Sarvam AI API",
    purpose: "Converts extracted speech audio into word-timed text",
    storage: "Temporary audio processing only — not saved on disk",
  },
] as const;

export default function ProcessorsPage() {
  return (
    <PublicPageShell
      eyebrow="Transparency"
      title="Where Everything Runs"
      description={`Simple overview of how ${SITE_CONFIG.productName} handles your files on ${SITE_CONFIG.domain}.`}
    >
      <DraftLegalBanner />

      <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
        <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
              <th className="px-5 py-4 font-semibold">Part</th>
              <th className="px-5 py-4 font-semibold">Where It Runs</th>
              <th className="px-5 py-4 font-semibold">What It Does</th>
              <th className="px-5 py-4 font-semibold">Storage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
            {DATA_FLOW.map((row) => (
              <tr key={row.step}>
                <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                  {row.step}
                </td>
                <td className="px-5 py-4">{row.where}</td>
                <td className="px-5 py-4">{row.purpose}</td>
                <td className="px-5 py-4">{row.storage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PublicPageShell>
  );
}
