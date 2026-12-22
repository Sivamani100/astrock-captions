import type { Metadata } from "next";
import Link from "next/link";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy Policy (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "Draft Privacy Policy covering browser video handling, voice/audio transcription via Sarvam AI, India DPDP Act 2023 & DPDP Rules 2025 compliance, and GDPR rights.",
};

export default function PrivacyPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft)"
      title="Privacy Policy"
      description={`How ${SITE_CONFIG.companyName} handles video, spoken voice audio, browser storage, and personal data.`}
    >
      <DraftLegalBanner />

      <article className="space-y-8 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. Data Fiduciary &amp; Scope
          </h2>
          <p>
            This draft Privacy Policy applies to {SITE_CONFIG.productName},
            operated by {SITE_CONFIG.companyName} ({SITE_CONFIG.needsInput.legalEntity}),{" "}
            {SITE_CONFIG.needsInput.registeredAddress}. Contact:{" "}
            {SITE_CONFIG.needsInput.supportEmail}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Video, Faces, and Voice Audio
          </h2>
          <p>
            Videos contain faces, voices, personal likenesses, and spoken speech.
            In Browser Studio (<code className="font-mono">/studio</code>), your
            video file remains inside your browser tab. Local WebAssembly FFmpeg
            extracts 16 kHz mono WAV audio locally and sends only small (&lt;30 s)
            audio chunks over HTTPS to <code className="font-mono">/api/transcribe</code>{" "}
            and onward to Sarvam AI (<code className="font-mono">saaras:v4</code>)
            solely to generate word-timed captions.
          </p>
          <p>
            Our Next.js server does not save uploaded audio chunks to disk.
            When you create an account and save caption projects, profile
            settings, caption JSON, usage logs, and support tickets are stored
            under Row-Level Security inside Supabase Postgres (project{" "}
            <code className="font-mono">{SITE_CONFIG.supabaseProjectRef}</code>,{" "}
            region <code className="font-mono">{SITE_CONFIG.supabaseRegion}</code>).
            Optional future server media retention: {SITE_CONFIG.needsInput.retentionPolicy}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Model Training Disclosure
          </h2>
          <p>
            {SITE_CONFIG.companyName} does not use your videos, audio chunks, or
            edited captions to train proprietary machine learning models. Audio
            sent to Sarvam AI is processed under Sarvam AI&apos;s API terms (see{" "}
            <Link href="/processors" className="text-[var(--color-accent)] underline">
              Sub-processors
            </Link>
            ).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            4. India DPDP Act 2023 &amp; DPDP Rules 2025 Status
          </h2>
          <p>
            Under India&apos;s Digital Personal Data Protection Rules, 2025 (notified
            13 November 2025): Data Protection Board establishment provisions took
            effect on 13 November 2025, Consent Manager provisions on 13 November
            2026, and core Data Fiduciary duties—including itemized privacy notices,
            verifiable parental consent for users under 18, data erasure schedules,
            72-hour breach reporting, and Grievance Officer SLAs—commence on 13 May
            2027. Currently active duties under Section 43A of the Information
            Technology Act, 2000 (SPDI Rules 2011) and CERT-In cyber-incident
            reporting (6-hour notice window) apply today.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            5. Users Under 18 &amp; GDPR Rights (EEA/UK)
          </h2>
          <p>
            {SITE_CONFIG.productName} is intended for creators aged 18 and older (or
            individuals acting with verifiable guardian consent where required by
            law). If you are located in the European Economic Area or UK, you may
            request access, correction, portability, restriction, or erasure of
            personal data you submit via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              our contact form
            </Link>{" "}
            or{" "}
            <Link href="/data-deletion" className="text-[var(--color-accent)] underline">
              Data Deletion controls
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            6. Grievance Redressal
          </h2>
          <p>
            For privacy or data queries, contact our Grievance Officer:{" "}
            {SITE_CONFIG.needsInput.grievanceOfficer}. See{" "}
            <Link href="/grievance" className="text-[var(--color-accent)] underline">
              Grievance Redressal
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicPageShell>
  );
}
