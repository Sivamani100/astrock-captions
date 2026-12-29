import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSecurityShieldVisual } from "@/components/site/VisualShowcaseBlocks";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = buildPageMetadata({
  title: `About ${SITE_CONFIG.productName} | ${SITE_CONFIG.domain}`,
  description:
    "Kaptions (kaptions.in) exists to help creators generate clean browser video captions without cloud saving, subscriptions, login walls, or export watermarks.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PublicPageShell
      eyebrow={`About ${SITE_CONFIG.productName}`}
      title="Clean Captions. Browser Privacy. Completely Free."
      description="Why we built Kaptions.in to run right inside your browser with zero paywalls, zero cloud saving, and zero restrictions."
      heroImage="/asserts/card-emerald.jpg"
      heroSideVisual={<HeroSecurityShieldVisual />}
      primaryCta={{ label: "Open Studio Free", href: "/app" }}
      secondaryCta={{ label: "Browser Privacy", href: "/security" }}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Why Kaptions Exists
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Creators speaking Indian languages and English shouldn&apos;t have to
            pay monthly fees, deal with watermarks, or upload huge video files
            to cloud accounts just to add clear captions across Telugu, Hindi,
            Tamil, Kannada, Malayalam, Bengali, and beyond.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            {SITE_CONFIG.productName} ({SITE_CONFIG.domain}) keeps everything simple:
            open the studio, drop your video, customize your captions, and download
            clean videos or subtitles right in your browser.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Core Promises
          </h2>
          <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            <li>
              <strong className="text-[var(--color-fg)]">Fully free forever:</strong>{" "}
              No pricing plans, no hidden limits, and zero watermarks.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Browser-side only:</strong>{" "}
              No cloud saving and no sign-up walls — your projects stay on your device.
            </li>
            <li>
              <strong className="text-[var(--color-fg)]">Clean &amp; simple:</strong>{" "}
              Straightforward controls so you can caption and publish faster.
            </li>
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">
          Get in Touch
        </h2>
        <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-3">
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Application</dt>
            <dd className="text-[var(--color-fg-muted)]">
              {SITE_CONFIG.productName} ({SITE_CONFIG.domain})
            </dd>
          </div>
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Support Email</dt>
            <dd className="text-[var(--color-fg-muted)]">
              {SITE_CONFIG.supportEmail}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-[var(--color-fg)]">Contact</dt>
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
