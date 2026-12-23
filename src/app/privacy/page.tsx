import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Draft Privacy Policy covering browser video handling, audio transcription via Sarvam AI, Supabase EU-west-1 storage, India DPDP Act 2023 & Rules 2025, EU/UK GDPR, and California CCPA/CPRA.",
};

export default function PrivacyPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Privacy Policy"
      description={`How ${SITE_CONFIG.companyName} handles video, spoken voice audio, browser storage, and account data across ${SITE_CONFIG.domain}.`}
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Data Fiduciary &amp; Global Scope
          </h2>
          <p>
            This draft Privacy Policy applies to {SITE_CONFIG.productName} (
            {SITE_CONFIG.domain}), operated by {SITE_CONFIG.companyName} (
            {SITE_CONFIG.needsInput.legalEntity}),{" "}
            {SITE_CONFIG.needsInput.registeredAddress}. Contact:{" "}
            {SITE_CONFIG.needsInput.supportEmail}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Video, Faces, Voice Audio &amp; Retention
          </h2>
          <p>
            Videos contain faces, voices, personal likenesses, and spoken speech.
            In the App workspace (<code className="font-mono">/app</code>), your raw MP4,
            MOV, or WebM video remains strictly inside your browser tab (0 days
            server video retention). Local WebAssembly FFmpeg extracts 16 kHz mono
            WAV audio and sends only sub-30 s WAV slices over HTTPS to{" "}
            <code className="font-mono">/api/transcribe</code> and Sarvam AI (
            <code className="font-mono">saaras:v4</code>) solely to return word-timed
            transcripts, without saving audio blobs to our server disk.
          </p>
          <p>
            When you create an account, profile settings, caption JSON projects,
            usage logs, and support tickets are stored under Row-Level Security in
            Supabase Postgres (project{" "}
            <code className="font-mono">{SITE_CONFIG.supabaseProjectRef}</code>,
            region <code className="font-mono">{SITE_CONFIG.supabaseRegion}</code>).
            Deleted accounts clear user rows immediately; backup purge window:{" "}
            {SITE_CONFIG.needsInput.backupPurgeWindow}. Optional future cloud upload
            retention: {SITE_CONFIG.needsInput.retentionPolicy}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. AI Model Training Policy
          </h2>
          <p>
            {SITE_CONFIG.companyName} does not train proprietary AI models on your
            videos, voice audio chunks, or captions. See{" "}
            <Link href="/processors" className="text-[var(--color-accent)] underline">
              Third-Party Sub-processors
            </Link>{" "}
            for Sarvam AI and Supabase details.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            4. India DPDP Act 2023, DPDP Rules 2025 &amp; CERT-In Incident Reporting
          </h2>
          <p>
            Under India&apos;s Digital Personal Data Protection Rules, 2025
            (notified 13 November 2025): Board establishment rules took effect 13
            November 2025, Consent Manager rules 13 November 2026, and Data
            Fiduciary obligations (itemized privacy notices, verifiable parental
            consent for users under 18, data erasure schedules, 72-hour breach
            notification, and Grievance Officer SLAs) take effect 13 May 2027.
            Currently active IT Act Section 43A (SPDI Rules 2011) safeguards and
            CERT-In 6-hour cyber-incident reporting apply today.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            5. EU &amp; UK GDPR, California (CCPA/CPRA) &amp; Under-18 Policy
          </h2>
          <p>
            {SITE_CONFIG.productName} is intended for creators aged 18+ or minors
            acting with verifiable guardian authorization. Users in the EEA, UK,
            and California have rights to access, portability (
            <code className="font-mono">/app/data-export</code>), correction, and
            erasure (<code className="font-mono">/app/delete-account</code>). We do
            not sell or share personal information for cross-context behavioral
            advertising under CCPA/CPRA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            6. Grievance Redressal
          </h2>
          <p>
            Contact our Grievance Officer: {SITE_CONFIG.needsInput.grievanceOfficer}.{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Redressal →
            </Link>
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
