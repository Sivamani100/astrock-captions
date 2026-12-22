import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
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
      primaryCta={{ label: `Caption ${lang.name} Video`, href: "/studio" }}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {(
          [
            { label: "Roman (translit)", text: lang.examples.roman },
            { label: "Mixed (codemix)", text: lang.examples.mixed },
            { label: "Native (transcribe)", text: lang.examples.native },
          ] as const
        ).map((sample) => (
          <div
            key={sample.label}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
          >
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
              {sample.label}
            </p>
            <p className="studio-shell mt-3 text-[18px] leading-snug text-[var(--color-fg)]">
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
