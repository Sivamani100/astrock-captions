import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `About Us | ${SITE_CONFIG.productName} by ${SITE_CONFIG.companyName}`,
  description:
    "Learn why Arkio Labs builds browser-first, word-timed caption software for Indian multilingual creators and teams.",
};

export default function AboutPage() {
  return (
    <PublicPageShell
      eyebrow={`Built by ${SITE_CONFIG.companyName}`}
      title="Respect the Timeline. Respect the Creator’s Files."
      description="Why we built a browser-first caption engine for Telugu, Hindi, Tamil, and English videos instead of forcing multi-hundred-megabyte uploads."
      heroImage="/asserts/card-emerald.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
      primaryCta={{ label: "Open App", href: "/app" }}
      secondaryCta={{ label: "Read Security Architecture", href: "/security" }}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Why this exists
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Creators speaking natural Telugu-English, Hinglish, or Tanglish often
            have to upload huge raw camera files to slow cloud dashboards—only to
            get mangled transliterations or captions that drift late in a five-minute
            timeline.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            {SITE_CONFIG.productName} processes the video locally with WebAssembly FFmpeg,
            sends only tiny 16 kHz audio slices, and anchors every highlight to real
            sample offsets and video frame callbacks.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Engineering Principles
          </h2>
          <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            <li>
              <strong className="text-[var(--color-fg)]">No fabricated claims:</strong>{" "}
              Every metric on this site describes tested pipeline behavior—zero
              invented accuracy scores or fake testimonials.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Word[] single source of truth:</strong>{" "}
              Editing a word spelling or splitting a caption line never corrupts adjacent timings.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Privacy by architecture:</strong>{" "}
              Raw video bytes remain on your device.
            </li>
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">
          Company &amp; Merchant Disclosure
        </h2>
        <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2">
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Operator</dt>
            <dd className="text-[var(--color-fg-muted)]">
              {SITE_CONFIG.companyName} · {SITE_CONFIG.needsInput.legalEntity}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Address</dt>
            <dd className="text-[var(--color-fg-muted)]">
              {SITE_CONFIG.needsInput.registeredAddress}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Contact</dt>
            <dd className="text-[var(--color-fg-muted)]">
              {SITE_CONFIG.needsInput.supportEmail}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Get in touch</dt>
            <dd>
              <Link href="/contact" className="text-[var(--color-accent)] underline">
                Open Contact Form →
              </Link>
            </dd>
          </div>
        </dl>
      </section>
    </PublicPageShell>
  );
}
