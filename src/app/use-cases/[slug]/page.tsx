import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroSafeAreaVisual } from "@/components/site/VisualShowcaseBlocks";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";
import { findUseCaseBySlug, USE_CASES } from "@/content/useCases";

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const uc = findUseCaseBySlug(slug);
  if (!uc) return { title: `Use Case | ${SITE_CONFIG.productName}` };
  return buildPageMetadata({
    title: `${uc.title} Captions | ${SITE_CONFIG.productName}`,
    description: uc.summary,
    path: `/use-cases/${uc.slug}`,
  });
}

export default async function UseCaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const uc = findUseCaseBySlug(slug);
  if (!uc) notFound();

  return (
    <PublicPageShell
      eyebrow={`Use Case · ${uc.badge}`}
      title={uc.headline}
      description={uc.summary}
      heroImage="/asserts/card-indigo.jpg"
      heroSideVisual={<HeroSafeAreaVisual />}
      primaryCta={{ label: "Open Kaptions Studio", href: "/app" }}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Recommended Studio Settings
          </h2>
          <dl className="mt-4 space-y-3 text-[15px]">
            <div>
              <dt className="font-semibold text-[var(--color-fg)]">Script Mode</dt>
              <dd className="text-[var(--color-fg-muted)]">{uc.recommendedMode}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-fg)]">Canvas Style</dt>
              <dd className="text-[var(--color-fg-muted)]">{uc.recommendedStyle}</dd>
            </div>
          </dl>

          <h3 className="heading mt-6 text-[18px] text-[var(--color-fg)]">
            Step-by-step Workflow
          </h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] text-[var(--color-fg-muted)]">
            {uc.workflowSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Practical Creator Tips
          </h2>
          <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            {uc.tips.map((tip) => (
              <li key={tip}>· {tip}</li>
            ))}
          </ul>

          <div className="mt-6 border-t border-[var(--color-line)] pt-5 text-[14px]">
            <Link href="/use-cases" className="text-[var(--color-accent)] underline">
              ← Back to all use cases
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
