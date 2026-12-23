import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";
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
  return {
    title: `${SITE_CONFIG.productName} vs ${item.competitor} | Comparison`,
    description: item.summary,
  };
}

export default async function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = findComparisonBySlug(slug);
  if (!item) notFound();

  return (
    <PublicPageShell
      eyebrow={`Factual Comparison · Reviewed ${item.reviewedOn}`}
      title={`${SITE_CONFIG.productName} vs ${item.competitor}`}
      description={item.summary}
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: `Try ${SITE_CONFIG.productName} App`, href: "/app" }}
    >
      <div className="space-y-8">
        <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
                <th className="px-5 py-4 font-semibold">Dimension</th>
                <th className="px-5 py-4 font-semibold">{SITE_CONFIG.productName}</th>
                <th className="px-5 py-4 font-semibold">{item.competitor}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
              {item.rows.map((row) => (
                <tr key={row.aspect}>
                  <td className="px-5 py-4 font-medium text-[var(--color-fg)]">
                    {row.aspect}
                  </td>
                  <td className="px-5 py-4">{row.ours}</td>
                  <td className="px-5 py-4">{row.theirs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              Choose {SITE_CONFIG.productName} if
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
              {item.chooseOursIf.map((pt) => (
                <li key={pt}>· {pt}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <h2 className="heading text-[20px] text-[var(--color-fg)]">
              Choose {item.competitor} if
            </h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
              {item.chooseTheirsIf.map((pt) => (
                <li key={pt}>· {pt}</li>
              ))}
            </ul>
          </section>
        </div>

        <p className="text-[14px] text-[var(--color-fg-muted)]">
          <Link href="/compare" className="text-[var(--color-accent)] underline">
            ← All comparisons
          </Link>
        </p>
      </div>
    </PublicPageShell>
  );
}
