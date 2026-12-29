import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Layers, Sparkles } from "lucide-react";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { COMPARISONS, findComparisonBySlug } from "@/content/comparisons";

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = findComparisonBySlug(slug);
  if (!item) return { title: `Comparison | ${SITE_CONFIG.productName}` };
  return buildPageMetadata({
    title: `${SITE_CONFIG.productName} vs ${item.competitor} | Comparison`,
    description: item.summary,
    path: `/compare/${item.slug}`,
  });
}

export default async function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = findComparisonBySlug(slug);
  if (!item) notFound();

  const related = COMPARISONS.filter(
    (other) => other.slug !== item.slug && other.category === item.category
  ).slice(0, 3);

  const fallbackRelated =
    related.length > 0
      ? related
      : COMPARISONS.filter((other) => other.slug !== item.slug).slice(0, 3);

  return (
    <PublicPageShell
      eyebrow={`${item.category} · Reviewed ${item.reviewedOn}`}
      title={`${SITE_CONFIG.productName} vs ${item.competitor}`}
      description={item.summary}
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: `Open ${SITE_CONFIG.productName} Studio Free`, href: "/app" }}
    >
      <div className="space-y-10">
        {/* 1. 4-Card Quick Verdict Highlights */}
        <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {item.highlights.map((h) => (
            <div
              key={h.label}
              className="flex flex-col justify-between rounded-[22px] border border-[var(--color-line)] bg-[var(--color-card)] p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-fg-muted)]">
                {h.label}
              </p>
              <div className="mt-3 space-y-1.5">
                <p className="text-[14.5px] font-semibold text-[#0568fd]">
                  {SITE_CONFIG.productName}: {h.ours}
                </p>
                <p className="text-[13px] text-[var(--color-fg-muted)]">
                  {item.competitor}: {h.theirs}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* 2. Snapshot Pill Strip */}
        <section className="grid gap-4 rounded-[24px] border border-[#0568fd]/25 bg-[#0568fd]/6 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-fg-muted)]">
              {item.competitor} Free Tier Catch
            </p>
            <p className="mt-1 text-[15px] font-medium text-[var(--color-fg)]">
              {item.freeTierSnapshot}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-fg-muted)]">
              {item.competitor} Paid Entry · vs {SITE_CONFIG.productName}
            </p>
            <p className="mt-1 text-[15px] font-medium text-[var(--color-fg)]">
              {item.paidStartingAt}{" "}
              <span className="font-semibold text-[#0568fd]">
                (vs $0 forever on {SITE_CONFIG.productName})
              </span>
            </p>
            <p className="mt-2 text-[12.5px] text-[var(--color-fg-muted)]">
              Official site:{" "}
              <a
                href={item.competitorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-accent)] underline hover:opacity-80"
              >
                {item.competitorUrl}
              </a>
            </p>
          </div>
        </section>

        {/* 3. Full Dimension-by-Dimension Comparison Table */}
        <section>
          <h2 className="heading mb-4 text-[24px] text-[var(--color-fg)]">
            Detailed Side-by-Side Comparison
          </h2>
          <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
            <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-[var(--color-bg-subtle)] text-[var(--color-fg)]">
                  <th className="px-5 py-4 font-semibold">Dimension</th>
                  <th className="px-5 py-4 font-semibold text-[#0568fd]">
                    {SITE_CONFIG.productName} ({SITE_CONFIG.domain})
                  </th>
                  <th className="px-5 py-4 font-semibold">{item.competitor}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {item.rows.map((row) => (
                  <tr key={row.aspect}>
                    <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                      {row.aspect}
                    </td>
                    <td className="bg-[#0568fd]/[0.03] px-5 py-4 font-medium text-[var(--color-fg)]">
                      {row.ours}
                    </td>
                    <td className="px-5 py-4">{row.theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Deep-Dive Architectural & Workflow Breakdown */}
        <section>
          <h2 className="heading mb-4 text-[24px] text-[var(--color-fg)]">
            Deep Dive: How {SITE_CONFIG.productName} Stands Out for Real Creators
          </h2>
          <div className="grid gap-4">
            {item.deepDive.map((sec) => (
              <article
                key={sec.title}
                className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0568fd]/12 text-[#0568fd]">
                    <Layers className="h-4 w-4" />
                  </span>
                  <div className="space-y-3">
                    <h3 className="heading text-[20px] text-[var(--color-fg)]">
                      {sec.title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
                      {sec.analysis}
                    </p>
                    <p className="rounded-xl border border-[#0568fd]/20 bg-[#0568fd]/8 px-4 py-3 text-[14.5px] leading-relaxed text-[var(--color-fg)]">
                      <strong className="text-[#0568fd]">What this means for you:</strong>{" "}
                      {sec.userBenefit}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Concrete User Benefits Box */}
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#0568fd]" />
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              Key User Benefits Switching From {item.competitor} to {SITE_CONFIG.productName}
            </h2>
          </div>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {item.userBenefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-bg)] px-4 py-3 text-[14px] text-[var(--color-fg)]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0568fd]" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Honest Decision Guide */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[24px] border border-[#0568fd]/25 bg-[var(--color-card)] p-6">
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              Choose {SITE_CONFIG.productName} if
            </h2>
            <ul className="mt-3 space-y-2.5 text-[14.5px] text-[var(--color-fg-muted)]">
              {item.chooseOursIf.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0568fd]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              Choose {item.competitor} if
            </h2>
            <ul className="mt-3 space-y-2.5 text-[14.5px] text-[var(--color-fg-muted)]">
              {item.chooseTheirsIf.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <span className="mt-0.5 text-[var(--color-fg-muted)]">·</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7. Bottom Navigation & Related Comparisons */}
        <section className="space-y-4 border-t border-[var(--color-line)] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="heading text-[18px] text-[var(--color-fg)]">
              More Comparisons
            </h2>
            <Link
              href="/compare"
              className="text-[14px] font-medium text-[var(--color-accent)] hover:underline"
            >
              ← View all {COMPARISONS.length} comparisons
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {fallbackRelated.map((rel) => (
              <Link
                key={rel.slug}
                href={`/compare/${rel.slug}`}
                className="group flex flex-col justify-between rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 transition-colors hover:bg-[var(--color-card-hover)]"
              >
                <div>
                  <span className="text-[11px] font-medium text-[#0568fd]">
                    {rel.category}
                  </span>
                  <p className="mt-1 text-[15px] font-semibold text-[var(--color-fg)]">
                    Kaptions vs {rel.competitor}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--color-fg-muted)] group-hover:text-[var(--color-fg)]">
                  Read breakdown <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
