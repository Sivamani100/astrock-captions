import type { Metadata } from "next";
import { BrandLogoMark } from "@/components/site/SiteHeader";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Press & Brand Kit | ${SITE_CONFIG.productName}`,
  description: `Official product summary and brand overview for ${SITE_CONFIG.productName} (${SITE_CONFIG.domain}).`,
  alternates: { canonical: "/press" },
};

export default function PressPage() {
  return (
    <PublicPageShell
      eyebrow="Brand Kit"
      title={`${SITE_CONFIG.productName} (${SITE_CONFIG.domain})`}
      description="Simple product overview and visual identity details."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <div className="flex items-center gap-3 text-[var(--color-fg)]">
            <BrandLogoMark className="h-10 w-10" />
            <span className="heading text-[28px] tracking-[-0.04em]">
              {SITE_CONFIG.productName}
            </span>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            {SITE_CONFIG.productName} ({SITE_CONFIG.domain}) is a free browser-based
            caption studio for Telugu, Hindi, Tamil, and English videos — with no
            accounts, no cloud saving, and no watermarks.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            Brand &amp; Contact
          </h2>
          <ul className="mt-3 space-y-2 text-[14px] text-[var(--color-fg-muted)]">
            <li>· Name: {SITE_CONFIG.productName}</li>
            <li>· Domain: {SITE_CONFIG.domain}</li>
            <li>· Brand Blue: <code className="font-mono">#0568fd</code></li>
            <li>· Contact: {SITE_CONFIG.supportEmail}</li>
          </ul>
        </section>
      </div>
    </PublicPageShell>
  );
}
