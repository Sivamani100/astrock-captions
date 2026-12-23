import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS } from "@/content/blog";
import { COMPARISONS } from "@/content/comparisons";
import { LANGUAGE_GUIDES } from "@/content/languages";
import { USE_CASES } from "@/content/useCases";

export const metadata: Metadata = {
  title: `HTML Sitemap | ${SITE_CONFIG.productName}`,
  description:
    "Browse every public page, tool, guide, comparison, language page, and compliance policy on KapnCut.",
};

export default function HtmlSitemapPage() {
  const publishedPosts = BLOG_POSTS.filter((p) => p.status === "published");

  return (
    <PublicPageShell
      eyebrow="Navigation"
      title="Site Map"
      description="Complete index of public marketing pages, tools, language guides, articles, and legal policies."
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 text-[14px]">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Core Product</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/" className="hover:underline">Home</Link></li>
            <li><Link href="/app" className="hover:underline">KapnCut App (/app)</Link></li>
            <li><Link href="/how-it-works" className="hover:underline">How It Works</Link></li>
            <li><Link href="/features" className="hover:underline">Features Overview</Link></li>
            <li><Link href="/features/auto-captions" className="hover:underline">Feature: Auto Captions</Link></li>
            <li><Link href="/features/styles" className="hover:underline">Feature: Canvas Styles</Link></li>
            <li><Link href="/features/editor" className="hover:underline">Feature: Word Editor</Link></li>
            <li><Link href="/features/export" className="hover:underline">Feature: SRT &amp; WebVTT Export</Link></li>
            <li><Link href="/templates" className="hover:underline">Style Gallery</Link></li>
            <li><Link href="/examples" className="hover:underline">Examples &amp; Timing Report</Link></li>
            <li><Link href="/pricing" className="hover:underline">Pricing</Link></li>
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
            <li><Link href="/learn" className="hover:underline">Learn Hub &amp; Safe Zones</Link></li>
            <li><Link href="/search" className="hover:underline">Search</Link></li>
            {LANGUAGE_GUIDES.map((l) => (
              <li key={l.slug}>
                <Link href={`/languages/${l.slug}`} className="hover:underline">
                  {l.name} ({l.code}) Captions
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
                <Link href={`/compare/${c.slug}`} className="hover:underline">vs {c.competitor}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Help, Company &amp; Status</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/sitemap" className="hover:underline">HTML Sitemap</Link></li>
            <li><Link href="/facts" className="hover:underline">Canonical Product Facts</Link></li>
            <li><Link href="/questions" className="hover:underline">100 AEO Questions</Link></li>
            <li><Link href="/benchmarks" className="hover:underline">Timing Benchmarks</Link></li>
            <li><Link href="/about" className="hover:underline">About Arkio Labs</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact Support</Link></li>
            <li><Link href="/press" className="hover:underline">Press &amp; Brand Kit</Link></li>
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
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Published Articles ({publishedPosts.length})</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/blog" className="hover:underline">Blog Index (40 Cluster Plan)</Link></li>
            {publishedPosts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="hover:underline">{p.title}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[19px] text-[var(--color-fg)]">Legal Drafts &amp; Policies</h2>
          <ul className="mt-3 space-y-2 text-[var(--color-accent)]">
            <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:underline">Terms of Service</Link></li>
            <li><Link href="/refund-policy" className="hover:underline">Refund &amp; Cancellation</Link></li>
            <li><Link href="/shipping-policy" className="hover:underline">Shipping &amp; Delivery</Link></li>
            <li><Link href="/cookies" className="hover:underline">Cookie Policy</Link></li>
            <li><Link href="/acceptable-use" className="hover:underline">Acceptable Use</Link></li>
            <li><Link href="/copyright" className="hover:underline">Copyright &amp; Takedown</Link></li>
            <li><Link href="/processors" className="hover:underline">Sub-processors</Link></li>
            <li><Link href="/data-deletion" className="hover:underline">Data Deletion</Link></li>
            <li><Link href="/grievance" className="hover:underline">Grievance Officer</Link></li>
            <li><Link href="/accessibility" className="hover:underline">Accessibility Statement</Link></li>
          </ul>
        </section>
      </div>
    </PublicPageShell>
  );
}
