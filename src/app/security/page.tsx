import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Privacy & Browser Safety | ${SITE_CONFIG.productName}`,
  description:
    "How Kaptions.in keeps your videos and saved projects in your browser with zero cloud saving and zero accounts.",
  alternates: { canonical: "/security" },
};

export default function SecurityPage() {
  return (
    <PublicPageShell
      eyebrow="Browser Safety"
      title="Your Videos Stay in Your Browser."
      description="No cloud saving, no user accounts, and no server-side video storage on Kaptions.in."
      heroImage="/asserts/visual-security.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
      primaryCta={{ label: "Product Overview", href: "/facts" }}
      secondaryCta={{ label: "Privacy Policy", href: "/privacy" }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            1. Video Processing in Your Browser
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Your MP4, MOV, or WebM video stays strictly inside your browser tab.
            Kaptions extracts audio locally on your device so large video files
            never get uploaded to remote video storage.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            2. Local Browser Drafts Only
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            There is no cloud saving and no login system. When you save a project
            draft, your captions are saved only inside your browser&apos;s local
            storage on this device.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            3. Clean &amp; Safe Subtitle Exports
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Exported `.srt`, `.vtt`, `.txt`, and `.mp4` files are generated cleanly
            inside your browser with safe text formatting and zero watermarks.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">
            4. Security Contact
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Report any security concern via{" "}
            <a href="/.well-known/security.txt" className="text-[var(--color-accent)] underline">
              /.well-known/security.txt
            </a>{" "}
            or email {SITE_CONFIG.securityContact}. Read our{" "}
            <Link href="/privacy" className="text-[var(--color-accent)] underline">
              Privacy Policy
            </Link>{" "}
            for full details.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
