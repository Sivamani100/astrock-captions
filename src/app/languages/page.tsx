import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe2, Sparkles } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { LANGUAGE_GUIDES } from "@/content/languages";

export const metadata: Metadata = buildPageMetadata({
  title: `23 Supported Indian & English Languages | ${SITE_CONFIG.productName}`,
  description:
    "Explore all 23 Sarvam speech-to-text languages supported free on Kaptions.in — Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili, Dogri & English.",
  path: "/languages",
});

export default function LanguagesHubPage() {
  return (
    <PublicPageShell
      eyebrow={`Languages · ${LANGUAGE_GUIDES.length} Supported Languages`}
      title="22 Indian Languages + English. Built Cleanly Into One Studio."
      description="Powered by Sarvam AI speech-to-text (`saaras:v4`) with Automatic Language Detection plus explicit tags for all 23 supported languages — offering Roman, Mixed, and Native scripts completely free."
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={
        <HeroLanguageMatrixVisual
          romanSample="Ee video lo Telugu mariyu English captions sync lo unnai."
          nativeSample="ఈ వీడియోలో తెలుగు మరియు ఇంగ్లీష్ క్యాప్షన్స్ సింక్‌లో ఉన్నాయి."
        />
      }
      primaryCta={{ label: "Open Studio Free", href: "/app" }}
    >
      <div className="space-y-12">
        {/* Highlight Row */}
        <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Languages",
              value: `${LANGUAGE_GUIDES.length} Languages`,
              detail: "22 official Indian languages + English (`en-IN`) + Auto-detect",
            },
            {
              label: "Output Modes",
              value: "3 Script Modes",
              detail: "Roman (translit), Mixed (codemix), Native Unicode (transcribe)",
            },
            {
              label: "Fonts Embedded",
              value: "13 Indic Scripts",
              detail: "Preloaded Google Noto fonts including Ol Chiki & Meitei Mayek",
            },
            {
              label: "Pricing & Limits",
              value: "$0 Forever",
              detail: "No per-language upgrades, watermarks, or account gates",
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-[22px] border border-[var(--color-line)] bg-[var(--color-card)] p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-fg-subtle)]">
                {card.label}
              </p>
              <p className="heading mt-2 text-[22px] text-[var(--color-fg)]">
                {card.value}
              </p>
              <p className="mt-1 text-[13.5px] leading-snug text-[var(--color-fg-muted)]">
                {card.detail}
              </p>
            </div>
          ))}
        </section>

        {/* All 23 Language Cards Grid */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="heading text-[26px] text-[var(--color-fg)]">
                Every Supported Language &amp; Script Guide
              </h2>
              <p className="mt-1 text-[15px] text-[var(--color-fg-muted)]">
                Open any language page to inspect Roman, Mixed, and Native script examples, fonts, and creator best practices.
              </p>
            </div>
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0568fd] hover:underline"
            >
              <Sparkles className="h-4 w-4" />
              Try any language in Studio
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LANGUAGE_GUIDES.map((lang) => (
              <Link
                key={lang.slug}
                href={`/languages/${lang.slug}`}
                className="group flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors hover:border-[#0568fd]/50 hover:bg-[var(--color-card-hover)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0568fd]">
                        <Globe2 className="h-3.5 w-3.5" />
                        {lang.bcp47} · {lang.family}
                      </span>
                      <h3 className="heading mt-2 text-[22px] text-[var(--color-fg)]">
                        {lang.name}{" "}
                        <span
                          className="ml-1 font-normal text-[var(--color-fg-muted)]"
                          style={{ fontFamily: "var(--font-caption)" }}
                        >
                          ({lang.nativeName})
                        </span>
                      </h3>
                    </div>

                    <span
                      className="shrink-0 rounded-full bg-[#0b1020] px-2.5 py-1 text-[12px] font-semibold"
                      style={{
                        color: lang.heroColor,
                        fontFamily: "var(--font-caption)",
                      }}
                    >
                      {lang.secondsWord}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--color-fg-muted)]">
                    {lang.overview}
                  </p>

                  <div
                    className="mt-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[13px] text-[var(--color-fg)]"
                    style={{ fontFamily: "var(--font-caption)" }}
                  >
                    <p className="truncate font-medium">{lang.examples.roman}</p>
                    <p className="mt-0.5 truncate text-[var(--color-fg-muted)]">
                      {lang.examples.native}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--color-line)] pt-3 text-[13px]">
                  <span className="text-[var(--color-fg-subtle)]">
                    {lang.scriptName}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0568fd] group-hover:underline">
                    Full Guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Master Reference Directory Table */}
        <section>
          <h2 className="heading mb-4 text-[24px] text-[var(--color-fg)]">
            Sarvam API Language Reference Table (23 Languages)
          </h2>
          <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
            <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-[var(--color-bg-subtle)] text-[var(--color-fg)]">
                  <th className="px-4 py-3.5 font-semibold">Language</th>
                  <th className="px-4 py-3.5 font-semibold">Native Name</th>
                  <th className="px-4 py-3.5 font-semibold">BCP-47 Tag</th>
                  <th className="px-4 py-3.5 font-semibold">Script System</th>
                  <th className="px-4 py-3.5 font-semibold">Primary Regions</th>
                  <th className="px-4 py-3.5 font-semibold">Guide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {LANGUAGE_GUIDES.map((lang) => (
                  <tr key={lang.slug}>
                    <td className="px-4 py-3 font-semibold text-[var(--color-fg)]">
                      {lang.name}
                    </td>
                    <td
                      className="px-4 py-3 text-[15px]"
                      style={{ fontFamily: "var(--font-caption)" }}
                    >
                      {lang.nativeName}
                    </td>
                    <td className="px-4 py-3 font-mono text-[13px] text-[#0568fd]">
                      {lang.bcp47}
                    </td>
                    <td className="px-4 py-3">{lang.scriptName}</td>
                    <td className="px-4 py-3">{lang.region}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/languages/${lang.slug}`}
                        className="font-medium text-[#0568fd] hover:underline"
                      >
                        View details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
