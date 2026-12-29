import type { Metadata } from "next";
import Link from "next/link";
import { buildBreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroPipelineVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Inline Word Editor | ${SITE_CONFIG.productName}`,
  description:
    "Click caption timestamps to jump immediately, fix word spellings inline, and split or merge captions without losing sync.",
  alternates: { canonical: "/features/editor" },
};

export default function EditorFeaturePage() {
  return (
    <PublicPageShell
      eyebrow="Feature · Word Editor"
      title="Fix Any Word Spelling Without Losing Audio Sync."
      description="Edit words, split lines, or merge captions smoothly while keeping every word matched to the audio."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroPipelineVisual />}
      primaryCta={{ label: "Open Studio Editor", href: "/app" }}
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
            <li>· Click any timestamp to jump straight to that moment in the video</li>
            <li>· Click any line or word to edit spelling inline</li>
            <li>· Split a caption at any word or merge two lines together</li>
            <li>· Save drafts directly inside your browser storage</li>
          </ul>
        </section>
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[21px] text-[var(--color-fg)]">Standalone Subtitle Editor</h2>
          <p className="mt-2 text-[15px] text-[var(--color-fg-muted)]">
            Already have an `.srt` file you want to tweak without a video?
          </p>
          <Link href="/tools/srt-editor" className="mt-4 inline-block text-[14px] text-[var(--color-accent)] underline">
            Open Free Browser SRT Editor →
          </Link>
        </section>
      </div>
    </PublicPageShell>
  );
}
