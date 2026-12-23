import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Inline Word Editor & Cue Split/Merge | ${SITE_CONFIG.productName}`,
  description:
    "Click caption timestamps to seek video immediately, fix word spellings inline, and split or merge captions without losing sync.",
};

export default function EditorFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Works Today"
      title="Fix Any Word Spelling Without Touching Audio Sync."
      description="Word[] stays the single source of truth—captions recompute cleanly without corrupting start or end timestamps."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Word Editor in App", href: "/app" }}
    >
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
          { name: "Editor", path: "/features/editor" },
        ])}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Editing Actions</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-fg-muted)]">
            <li>· Click timestamp range (`0:12.40 – 0:14.85`) to seek exact frame</li>
            <li>· Click any word chip to rename text inline without timeline drift</li>
            <li>· Split a caption at any word or merge with the next cue</li>
            <li>· Save drafts directly to browser storage &amp; Supabase Postgres (/app)</li>
          </ul>
        </section>
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Also Available Standalone</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Already have an `.srt` file you want to tweak without video?
          </p>
          <Link href="/tools/srt-editor" className="mt-4 inline-block text-[14px] text-[var(--color-accent)] underline">
            Open Free Browser SRT Editor →
          </Link>
        </section>
      </div>
    </PublicPageShell>
  );
}
