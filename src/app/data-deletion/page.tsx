import type { Metadata } from "next";
import Link from "next/link";
import { ClearLocalDataButton } from "@/components/legal/ClearLocalDataButton";
import { DraftLegalBanner } from "@/components/site/DraftLegalBanner";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Data Deletion & Retention (Draft) | ${SITE_CONFIG.productName}`,
  description:
    "How to erase browser drafts immediately and understand data retention schedules.",
};

export default function DataDeletionPage() {
  return (
    <PublicPageShell
      eyebrow="Legal (Draft) · DPDP Rights"
      title="Data Deletion & Retention"
      description="You hold direct control over browser drafts today and account erasure requests once cloud storage launches."
    >
      <DraftLegalBanner />

      <div className="space-y-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] sm:p-10">
        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            1. What is Retained on Servers Today
          </h2>
          <p>
            Zero source videos or caption projects are stored on {SITE_CONFIG.companyName}{" "}
            servers today. Audio chunks sent through <code className="font-mono">/api/transcribe</code>{" "}
            are processed in memory and not saved on server disk. Planned server
            retention once cloud accounts launch:{" "}
            {SITE_CONFIG.needsInput.retentionPolicy}.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            2. Delete Local Browser Drafts Right Now
          </h2>
          <p>
            Drafts you saved from Studio using &ldquo;Save Draft&rdquo; live inside{" "}
            <code className="font-mono">localStorage</code> on this device only.
            Click below to erase them immediately:
          </p>
          <ClearLocalDataButton />
        </section>

        <section className="space-y-2">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            3. Request Account or Support Record Deletion
          </h2>
          <p>
            To request erasure of any future account record or submitted support
            request under India DPDP or GDPR, write via{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              our Contact page
            </Link>{" "}
            (Topic: Privacy / DPDP Deletion Request).
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
