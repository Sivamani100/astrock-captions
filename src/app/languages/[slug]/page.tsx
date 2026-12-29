import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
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
  return buildPageMetadata({
    title: `${lang.name} (${lang.nativeName}) Video Captions | ${SITE_CONFIG.productName}`,
    description: lang.headline,
    path: `/languages/${lang.slug}`,
  });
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
      eyebrow={`Language · ${lang.name} (${lang.nativeName}) · ${lang.bcp47}`}
      title={lang.headline}
      description={lang.overview}
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={
        <HeroLanguageMatrixVisual
          romanSample={lang.examples.roman}
          nativeSample={lang.examples.native}
        />
      }
      primaryCta={{ label: `Caption ${lang.name} Video Free`, href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Languages", path: "/languages" },
          { name: `${lang.name} (${lang.nativeName})`, path: `/languages/${lang.slug}` },
        ])}
      />
      <div className="space-y-10">
        {/* 1. 4-Card Quick Language Verdict */}
        <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {lang.highlights.map((h) => (
            <div
              key={h.label}
              className="flex flex-col justify-between rounded-[22px] border border-[var(--color-line)] bg-[var(--color-card)] p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-fg-subtle)]">
                {h.label}
              </p>
              <div className="mt-2.5 space-y-1">
                <p
                  className="heading text-[21px] text-[#0568fd]"
                  style={{ fontFamily: "var(--font-caption)" }}
                >
                  {h.value}
                </p>
                <p className="text-[13.5px] leading-snug text-[var(--color-fg-muted)]">
                  {h.detail}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* 2. Script Output Cards: Roman, Mixed, Native */}
        <section>
          <h2 className="heading mb-4 text-[24px] text-[var(--color-fg)]">
            {lang.name} Script Modes: Roman, Mixed &amp; Native Preview
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {(
              [
                {
                  label: "Roman (English letters)",
                  text: lang.examples.roman,
                  image: "/asserts/card-indigo.jpg",
                },
                {
                  label: "Mixed (Native + English)",
                  text: lang.examples.mixed,
                  image: "/asserts/card-emerald.jpg",
                },
                {
                  label: `Native (${lang.nativeName})`,
                  text: lang.examples.native,
                  image: "/asserts/visual-languages.jpg",
                },
              ] as const
            ).map((sample) => (
              <div
                key={sample.label}
                className="relative isolate overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white"
              >
                <div aria-hidden="true" className="grain absolute inset-0 -z-10">
                  <img
                    src={sample.image}
                    alt=""
                    className="h-full w-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60" />
                </div>
                <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#facc15] backdrop-blur">
                  {sample.label}
                </p>
                <p
                  className="studio-shell mt-5 rounded-[14px] border border-white/15 bg-black/55 p-4 text-[17.5px] leading-snug text-white"
                  style={{ fontFamily: "var(--font-caption)" }}
                >
                  {sample.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Comprehensive Language Capabilities & Technical Specs Table */}
        <section>
          <h2 className="heading mb-4 text-[24px] text-[var(--color-fg)]">
            {lang.name} Caption Specifications ({lang.bcp47})
          </h2>
          <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
            <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-[var(--color-bg-subtle)] text-[var(--color-fg)]">
                  <th className="px-5 py-4 font-semibold">Dimension</th>
                  <th className="px-5 py-4 font-semibold text-[#0568fd]">
                    {lang.name} ({lang.nativeName}) Support in {SITE_CONFIG.productName}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                <tr>
                  <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                    Language Family &amp; Regions
                  </td>
                  <td className="px-5 py-4">
                    {lang.family} · {lang.region}
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                    Primary Writing System
                  </td>
                  <td className="px-5 py-4">{lang.scriptName}</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                    Homepage Animation Showcase Word
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className="inline-flex items-center rounded-lg bg-[#0b1020] px-2.5 py-0.5 text-[15px] font-semibold"
                      style={{
                        color: lang.heroColor,
                        fontFamily: "var(--font-caption)",
                      }}
                    >
                      {lang.secondsWord}
                    </span>
                    <span className="ml-2 text-[13px] opacity-80">
                      (shown alternating with English in the Kaptions hero)
                    </span>
                  </td>
                </tr>
                {lang.specs.map((row) => (
                  <tr key={row.aspect}>
                    <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                      {row.aspect}
                    </td>
                    <td className="px-5 py-4">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Deep-Dive Architectural & Workflow Guide */}
        <section>
          <h2 className="heading mb-4 text-[24px] text-[var(--color-fg)]">
            Deep Dive: Creating High-Retention {lang.name} Captions
          </h2>
          <div className="grid gap-4">
            {lang.deepDive.map((item) => (
              <div
                key={item.title}
                className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7"
              >
                <h3 className="heading flex items-center gap-2 text-[19px] text-[var(--color-fg)]">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#0568fd]" />
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Practical Creator Tips + FAQ */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7">
            <h2 className="heading text-[21px] text-[var(--color-fg)]">
              Tips for {lang.name} Captions
            </h2>
            <ul className="mt-4 space-y-3 text-[15px] text-[var(--color-fg-muted)]">
              {lang.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0568fd]/12 text-[#0568fd]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="leading-snug text-[var(--color-fg)]">{tip}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <Link
                href="/app"
                className="inline-flex h-[44px] items-center gap-2 rounded-[14px] bg-[#0568fd] px-5 text-[14px] font-semibold text-white hover:opacity-90"
              >
                Start {lang.name} Project Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7">
            <h2 className="heading text-[21px] text-[var(--color-fg)]">
              {lang.name} Caption FAQs
            </h2>
            <div className="mt-4 space-y-4">
              {lang.faq.map((q) => (
                <div
                  key={q.question}
                  className="border-b border-[var(--color-line)] pb-3.5 last:border-none last:pb-0"
                >
                  <p className="font-semibold text-[15px] text-[var(--color-fg)]">
                    {q.question}
                  </p>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
                    {q.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Complete 23-Language Navigator */}
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              All {LANGUAGE_GUIDES.length} Supported Languages on {SITE_CONFIG.domain}
            </h2>
            <Link
              href="/languages"
              className="text-[13.5px] font-semibold text-[#0568fd] hover:underline"
            >
              View Full Languages Directory →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2 text-[13.5px]">
            {LANGUAGE_GUIDES.map((other) => (
              <Link
                key={other.slug}
                href={`/languages/${other.slug}`}
                className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                  other.slug === lang.slug
                    ? "bg-[#0568fd] text-white"
                    : "border border-[var(--color-line)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                {other.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
