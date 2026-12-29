import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS } from "@/content/blog";
import { COMPARISONS } from "@/content/comparisons";
import { LANGUAGE_GUIDES } from "@/content/languages";
import { USE_CASES } from "@/content/useCases";

export const metadata: Metadata = {
  title: `Site Map | ${SITE_CONFIG.productName}`,
  description:
    "Browse every public page, tool, guide, comparison, language guide, and policy on Kaptions.in.",
  alternates: { canonical: "/sitemap" },
};

export default function HtmlSitemapPage() {
  const publishedPosts = BLOG_POSTS;

  return (
    <PublicPageShell
      eyebrow="Navigation"
      title="Site Map"
      description="Complete index of pages, tools, language guides, articles, and policies on Kaptions.in."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 text-[14px]">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Core Studio</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/" className="hover:underline">Home</Link></li>
            <li><Link href="/app" className="hover:underline">Kaptions Studio (/app)</Link></li>
            <li><Link href="/how-it-works" className="hover:underline">How It Works</Link></li>
            <li><Link href="/features" className="hover:underline">Features</Link></li>
            <li><Link href="/features/auto-captions" className="hover:underline">Auto Captions</Link></li>
            <li><Link href="/features/styles" className="hover:underline">Caption Styles</Link></li>
            <li><Link href="/features/editor" className="hover:underline">Word Editor</Link></li>
            <li><Link href="/features/export" className="hover:underline">MP4, SRT &amp; VTT Export</Link></li>
            <li><Link href="/templates" className="hover:underline">Style Gallery</Link></li>
            <li><Link href="/examples" className="hover:underline">Examples</Link></li>
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Free Tools &amp; Guides</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/tools" className="hover:underline">All Browser Tools</Link></li>
            <li><Link href="/tools/srt-to-vtt" className="hover:underline">SRT to VTT Converter</Link></li>
            <li><Link href="/tools/vtt-to-srt" className="hover:underline">VTT to SRT Converter</Link></li>
            <li><Link href="/tools/srt-time-shifter" className="hover:underline">SRT Time Shifter</Link></li>
            <li><Link href="/tools/srt-to-txt" className="hover:underline">SRT to TXT Transcript</Link></li>
            <li><Link href="/tools/srt-editor" className="hover:underline">Browser SRT Editor</Link></li>
            <li><Link href="/tools/srt-merger" className="hover:underline">SRT Subtitle Merger</Link></li>
            <li><Link href="/learn" className="hover:underline">Learn Hub</Link></li>
            <li><Link href="/languages" className="hover:underline">All {LANGUAGE_GUIDES.length} Supported Languages</Link></li>
            <li><Link href="/search" className="hover:underline">Search</Link></li>
            {LANGUAGE_GUIDES.map((l) => (
              <li key={l.slug}>
                <Link href={`/languages/${l.slug}`} className="hover:underline">
                  {l.name} Captions
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Use Cases &amp; Comparisons</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/use-cases" className="hover:underline">All Use Cases</Link></li>
            {USE_CASES.map((u) => (
              <li key={u.slug}>
                <Link href={`/use-cases/${u.slug}`} className="hover:underline">{u.title}</Link>
              </li>
            ))}
            <li><Link href="/compare" className="hover:underline">All Comparisons</Link></li>
            {COMPARISONS.map((c) => (
              <li key={c.slug}>
                <Link href={`/compare/${c.slug}`} className="hover:underline">Kaptions vs {c.competitor}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Help &amp; Info</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/sitemap" className="hover:underline">Site Map</Link></li>
            <li><Link href="/facts" className="hover:underline">Product Overview</Link></li>
            <li><Link href="/questions" className="hover:underline">Q&amp;A</Link></li>
            <li><Link href="/benchmarks" className="hover:underline">Sync &amp; Quality</Link></li>
            <li><Link href="/about" className="hover:underline">About Kaptions</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            <li><Link href="/press" className="hover:underline">Brand Kit</Link></li>
            <li><Link href="/help" className="hover:underline">Help Centre</Link></li>
            <li><Link href="/faq" className="hover:underline">FAQ</Link></li>
            <li><Link href="/troubleshooting" className="hover:underline">Troubleshooting</Link></li>
            <li><Link href="/status" className="hover:underline">System Status</Link></li>
            <li><Link href="/changelog" className="hover:underline">Changelog</Link></li>
            <li><Link href="/roadmap" className="hover:underline">Roadmap</Link></li>
            <li><Link href="/feedback" className="hover:underline">Feedback</Link></li>
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Guides ({publishedPosts.length})</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/blog" className="hover:underline">All Guides</Link></li>
            {publishedPosts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="hover:underline">{p.title}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Privacy &amp; Policies</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/security" className="hover:underline">Browser Safety</Link></li>
            <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:underline">Terms of Use</Link></li>
            <li><Link href="/cookies" className="hover:underline">Browser Storage</Link></li>
            <li><Link href="/acceptable-use" className="hover:underline">Acceptable Use</Link></li>
            <li><Link href="/copyright" className="hover:underline">Copyright</Link></li>
            <li><Link href="/processors" className="hover:underline">Data Flow</Link></li>
            <li><Link href="/data-deletion" className="hover:underline">Clear Browser Data</Link></li>
            <li><Link href="/grievance" className="hover:underline">Grievance Contact</Link></li>
            <li><Link href="/accessibility" className="hover:underline">Accessibility</Link></li>
          </ul>
        </section>
      </div>
    </PublicPageShell>
  );
}
