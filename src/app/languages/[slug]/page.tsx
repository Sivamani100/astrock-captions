import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";
import { findLanguageGuideBySlug, LANGUAGE_GUIDES } from "@/content/languages";

export function generateStaticParams() {
  return LANGUAGE_GUIDES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lang = findLanguageGuideBySlug(slug);
  if (!lang) return { title: `Languages | ${SITE_CONFIG.productName}` };
  return {
    title: `${lang.name} (${lang.code}) Video Captions | ${SITE_CONFIG.productName}`,
    description: lang.headline,
  };
}

export default async function LanguageGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = findLanguageGuideBySlug(slug);
  if (!lang) notFound();

  return (
    <PublicPageShell
      eyebrow={`Language Support · ${lang.code}`}
      title={lang.headline}
      description={lang.overview}
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={
        <HeroLanguageMatrixVisual
          romanSample={lang.examples.roman}
          nativeSample={lang.examples.native}
        />
      }
      primaryCta={{ label: `Caption ${lang.name} Video`, href: "/app" }}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {(
          [
            { label: "Roman (translit)", text: lang.examples.roman, image: "/asserts/card-indigo.jpg" },
            { label: "Mixed (codemix)", text: lang.examples.mixed, image: "/asserts/card-emerald.jpg" },
            { label: "Native (transcribe)", text: lang.examples.native, image: "/asserts/visual-languages.jpg" },
          ] as const
        ).map((sample) => (
          <div
            key={sample.label}
            className="relative isolate overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white"
          >
            <div aria-hidden="true" className="grain absolute inset-0 -z-10">
              <img src={sample.image} alt="" className="h-full w-full object-cover opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60" />
            </div>
            <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#facc15] backdrop-blur">
              {sample.label}
            </p>
            <p className="studio-shell mt-5 rounded-[14px] border border-white/15 bg-black/55 p-4 text-[17.5px] leading-snug text-white">
              {sample.text}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <h2 className="heading text-[22px] text-[var(--color-fg)]">
          Best Practices for {lang.name} Captions
        </h2>
        <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
          {lang.tips.map((tip) => (
            <li key={tip}>· {tip}</li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--color-line)] pt-5 text-[14px]">
          {LANGUAGE_GUIDES.map((other) => (
            <Link
              key={other.slug}
              href={`/languages/${other.slug}`}
              className={`rounded-full px-3.5 py-1.5 font-medium ${
                other.slug === lang.slug
                  ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                  : "border border-[var(--color-line)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              {other.name} ({other.code})
            </Link>
          ))}
        </div>
      </section>
    </PublicPageShell>
  );
}
