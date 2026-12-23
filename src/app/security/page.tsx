import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Security & OWASP Controls | ${SITE_CONFIG.productName}`,
  description:
    "Architecture, OWASP Top 10 / ASVS L2 controls, upload validation, rate limits, CSP/HSTS headers, RLS boundaries, and RFC 9116 security contact.",
};

export default function SecurityPage() {
  return (
    <PublicPageShell
      eyebrow="Security & OWASP ASVS L2"
      title="Where Every Byte Goes & How We Defend It."
      description="Browser-isolated extraction, strict WAV/container verification, Postgres Row-Level Security, rate limits, and responsible disclosure."
      heroImage="/asserts/visual-security.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
      primaryCta={{ label: "Review Canonical Facts", href: "/facts" }}
      secondaryCta={{ label: "Privacy Policy", href: "/privacy" }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            1. Local Video &amp; Disguised-Upload Checks
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Raw videos stay in browser memory (`WORKERFS` single-file extraction—zero
            remote playlist fetches). Client container validation sniffs ISOBMFF/WebM
            bytes, and <code className="font-mono">POST /api/transcribe</code> strictly
            verifies binary <code className="font-mono">RIFF....WAVE</code> headers,
            rejecting disguised non-WAV payloads, empty chunks, and chunks &gt;= 30 s
            or &gt; 4 MB.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            2. Multi-Tenant Isolation &amp; Private Storage
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            All Supabase <code className="font-mono">public</code> tables and private{" "}
            <code className="font-mono">exports</code>/<code className="font-mono">avatars</code>{" "}
            buckets enforce Row-Level Security matching <code className="font-mono">(select auth.uid())</code>.
            Client requests cannot escalate plan IDs, and admin views verify{" "}
            <code className="font-mono">app_metadata.role = &apos;admin&apos;</code>{" "}
            with optional strict MFA (<code className="font-mono">aal2</code>).
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            3. Cost Abuse, Rate Limits &amp; Subtitle Escaping
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Endpoints enforce per-IP and per-account rate limits (HTTP 429 +{" "}
            <code className="font-mono">Retry-After</code>), daily speech-to-text budget
            guardrails, server-side key isolation, and delimiter escaping blocking
            injected <code className="font-mono">--&gt;</code> cue markers in exported
            SRT/WebVTT files.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            4. Web Headers &amp; Vulnerability Disclosure
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            All routes serve strict Content Security Policy, HSTS,{" "}
            <code className="font-mono">X-Content-Type-Options: nosniff</code>, and{" "}
            <code className="font-mono">X-Frame-Options: DENY</code>. Report security
            issues via{" "}
            <a href="/.well-known/security.txt" className="text-[var(--color-accent)] underline">
              /.well-known/security.txt
            </a>{" "}
            ({SITE_CONFIG.needsInput.securityContact}). Review{" "}
            <Link href="/privacy" className="text-[var(--color-accent)] underline">
              Privacy Policy
            </Link>{" "}
            for CERT-In 6h / DPDP 72h incident duties.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
