import type { Metadata } from "next";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Third-Party Sub-processors (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "List of third-party infrastructure, speech-to-text, and planned payment processors.",
};

const PROCESSORS = [
  {
    vendor: "Sarvam AI (saaras:v4 API)",
    status: "Active Today",
    purpose: "Speech-to-text transcription of < 30 s WAV audio chunks",
    dataShared: "16 kHz mono PCM WAV chunks + optional language/keyterms",
    location: "India / Provider cloud regions",
  },
  {
    vendor: "Supabase (Project: KapnCut)",
    status: "Active Today",
    purpose: "User authentication, Postgres database (projects, usage ledger, tickets), and private export storage",
    dataShared: "Account email, profile preferences, saved caption JSON, usage metadata, support tickets",
    location: "EU West (Ireland · eu-west-1)",
  },
  {
    vendor: "Hosting / Runtime Provider",
    status: "Active Today",
    purpose: "Serves Next.js web application and API proxy routes",
    dataShared: "[NEEDS INPUT: Specify production web host & CDN region]",
    location: "[NEEDS INPUT: Server region]",
  },
  {
    vendor: "YouPI-PG (Self-Hosted UPI Gateway)",
    status: "Configured via Env",
    purpose: "Direct-to-bank UPI checkout QR, webhook HMAC events, and UTR reconciliation",
    dataShared: "Order ID, payer email/name, INR amount in paise, UPI UTR verification state",
    location: "Self-hosted by KapnCut operator (India)",
  },
] as const;

export default function ProcessorsPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Third-Party Sub-processors"
      description={`Vendors involved in running ${SITE_CONFIG.productName}.`}
    >
      <DraftLegalBanner />

      <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
        <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
              <th className="px-5 py-4 font-semibold">Vendor</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Purpose</th>
              <th className="px-5 py-4 font-semibold">Data Processed</th>
              <th className="px-5 py-4 font-semibold">Location</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
            {PROCESSORS.map((row) => (
              <tr key={row.vendor}>
                <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                  {row.vendor}
                </td>
                <td className="px-5 py-4">{row.status}</td>
                <td className="px-5 py-4">{row.purpose}</td>
                <td className="px-5 py-4">{row.dataShared}</td>
                <td className="px-5 py-4">{row.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PublicPageShell>
  );
}
