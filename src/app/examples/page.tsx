import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = buildPageMetadata({
  title: `Examples | ${SITE_CONFIG.productName}`,
  description:
    "See sample Roman, Mixed, and Native script captions across Indian languages and English on Kaptions.in.",
  path: "/examples",
});

export default function ExamplesPage() {
  return (
    <PublicPageShell
      eyebrow="Caption Examples"
      title="See Roman, Mixed & Native Captions in Action."
      description="Preview how Kaptions formats bilingual and regional speech cleanly across scripts."
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={<HeroLanguageMatrixVisual />}
      primaryCta={{ label: "Try With Your Video in Studio", href: "/app" }}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Telugu + English (Roman)",
              label: "English letters",
              text: "Ee video lo Telugu mariyu English sync lo unnai.",
              image: "/asserts/card-indigo.jpg",
            },
            {
              title: "Hindi + English (Mixed)",
              label: "Native + English",
              text: "इस video में हर word बिल्कुल perfect timing पर होगा।",
              image: "/asserts/card-emerald.jpg",
            },
            {
              title: "Tamil (Native)",
              label: "Original script",
              text: "ஒவ்வொரு வார்த்தையும் சரியான நேரத்தில் தோன்றும்.",
              image: "/asserts/visual-languages.jpg",
            },
          ].map((ex) => (
            <section
              key={ex.title}
              className="relative isolate overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white"
            >
              <div aria-hidden="true" className="grain absolute inset-0 -z-10">
                <img src={ex.image} alt="" className="h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60" />
              </div>
              <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#facc15] backdrop-blur">
                {ex.title}
              </p>
              <p className="mt-4 text-[12px] text-white/70">{ex.label}</p>
              <p className="studio-shell mt-2.5 rounded-[14px] border border-white/15 bg-black/55 p-4 text-[17px] leading-snug text-white">
                {ex.text}
              </p>
            </section>
          ))}
        </div>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Try It Free Right in Your Browser
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Open Studio, drop any video, pick your favorite look from 120 modern
            templates across 36 fonts, and export your captioned MP4 video or subtitle
            files in seconds — completely free.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[14px]">
            <Link href="/how-it-works" className="text-[var(--color-accent)] underline">
              See how it works →
            </Link>
            <Link href="/templates" className="text-[var(--color-accent)] underline">
              Browse style gallery →
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
