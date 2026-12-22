import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Security & Data Handling | ${SITE_CONFIG.productName}`,
  description:
    "Exact breakdown of what stays in your browser, how audio chunks reach Sarvam AI, API key isolation, and cross-origin protections.",
};

export default function SecurityPage() {
  return (
    <PublicPageShell
      eyebrow="Security & Architecture"
      title="Where Every Byte Goes During Processing."
      description="Transparent documentation of local browser extraction, ephemeral transcription chunks, and server API controls."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            1. Video files remain in browser memory
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            MP4, MOV, and WebM files selected in <code className="font-mono">/studio</code> are
            validated and read locally via FFmpeg WebAssembly using WORKERFS. The
            raw video bytes are never transmitted to {SITE_CONFIG.companyName} servers.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            2. Ephemeral audio chunks under 30 s
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Only 16 kHz mono WAV chunks (20–28 s windows) are POSTed to{" "}
            <code className="font-mono">/api/transcribe</code>, validated by Zod,
            and forwarded over HTTPS to Sarvam AI (<code className="font-mono">saaras:v4</code>).
            Our server does not write audio blobs or transcripts to disk.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            3. Server-only API secrets
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            <code className="font-mono">SARVAM_API_KEY</code> and planned{" "}
            <code className="font-mono">RAZORPAY_KEY_SECRET</code> live exclusively in
            server environment variables and are never serialized into client bundles
            or logged. Razorpay webhook &amp; signature checks use constant-time
            HMAC-SHA256 verification.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            4. Local drafts &amp; third-party training
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            {SITE_CONFIG.companyName} does not use your videos or captions to train AI models.
            Browser drafts saved to <code className="font-mono">/app</code> sit solely in{" "}
            <code className="font-mono">localStorage</code> under your control. See{" "}
            <Link href="/processors" className="text-[var(--color-accent)] underline">
              Sub-processors
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-[var(--color-accent)] underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
