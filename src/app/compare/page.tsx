import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import { CompareDirectoryClient } from "@/components/compare/CompareDirectoryClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroToolsVisual } from "@/components/site/VisualShowcaseBlocks";
import { SITE_CONFIG } from "@/config/site";
import { COMPARISONS } from "@/content/comparisons";

export const metadata: Metadata = {
  title: `Comparisons — Kaptions vs Every Video Caption Tool | ${SITE_CONFIG.productName}`,
  description:
    "Comprehensive side-by-side comparisons between Kaptions.in and Submagic, CapCut, VEED, Kapwing, Captions App, Descript, OpusClip, FluxoCut, Kavioo, Clipchamp, Canva, and more.",
  alternates: { canonical: "/compare" },
};

const CORE_PILLARS = [
  {
    title: "100% Free Forever",
    detail:
      "Most caption tools lock clean exports behind $15–$69/month credit tiers or Pro badges. Kaptions unlocks every template, font, and export at $0 forever.",
  },
  {
    title: "Zero Watermarks & Download Locks",
    detail:
      "Never spend 30 minutes editing only to hit a corner logo stamp, a 720p cap, or blocked .srt downloads like Kapwing Free and SubtitleBee.",
  },
  {
    title: "Videos Stay in Your Browser",
    detail:
      "Competitors require uploading whole MP4/MOV files to cloud storage buckets (often purging free drafts in 3 days). Kaptions renders right on your device.",
  },
  {
    title: "Roman, Mixed & Native Indian Scripts",
    detail:
      "Built-in Tenglish, Hinglish, Tanglish, and Native scripts across Telugu, Hindi, Tamil, and English — plus up to 50 custom brand/slang words.",
  },
] as const;

const COMMON_TRAPS = [
  {
    trap: "Export-Stage Watermark & Quality Caps",
    competitors: "Submagic Free, VEED Free, Kapwing Free, Descript Free, Zubtitle Free, FlexClip Free, ZapCap Free, OpusClip Free, Happy Scribe Free",
    ours: "1080p HD and 720p MP4 + clean SRT, VTT & TXT downloads always unbranded",
  },
  {
    trap: "Credit Expiration & 1–5 Min Duration Ceilings",
    competitors: "Submagic (2–5 min max), Zeemo (1 min max free), ZapCap (90s max), Kapwing (4 min max), VEED (expiring annual credits), Descript (1 media hr/mo)",
    ours: "No length ceilings, no credit math, and unlimited monthly runs",
  },
  {
    trap: "3-Day Cloud Deletion & Disabled Downloads",
    competitors: "Kapwing Free (3-day delete), Zeemo Free (3-day delete), OpusClip Free (3-day lock), SubtitleBee & Klap (downloads blocked free)",
    ours: "Local browser drafts with zero expiry clocks and instant free downloads",
  },
  {
    trap: "Code-Switching Indian Language Gaps & Paid Plugins",
    competitors: "Global tools force Devanagari/native script or charge $19–$39/mo; local plugins like Kavioo (30m limit) & FluxoCut charge recurring fees",
    ours: "Free Telugu, Hindi, Tamil & English with instant Roman / Mixed / Native toggles",
  },
] as const;

export default function CompareIndexPage() {
  return (
    <PublicPageShell
      eyebrow={`Market Comparison · ${COMPARISONS.length} Platforms Audited`}
      title="How Kaptions Compares Across Every Caption Tool."
      description="Compare Kaptions.in against viral short-form caption SaaS tools, cloud video editors, Indian regional plugins, podcast apps, and pro desktop NLEs."
      heroImage="/asserts/visual-tools.jpg"
      heroSideVisual={<HeroToolsVisual />}
      primaryCta={{ label: "Open Studio Free", href: "/app" }}
    >
      <div className="space-y-12">
        {/* 1. Core Why-Kaptions-Wins Pillars */}
        <section>
          <h2 className="heading text-[26px] text-[var(--color-fg)]">
            Why Creators Switch to Kaptions
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PILLARS.map((p) => (
              <div
                key={p.title}
                className="flex flex-col justify-between rounded-[22px] border border-[var(--color-line)] bg-[var(--color-card)] p-5"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0568fd]/12 text-[#0568fd]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <h3 className="heading mt-3.5 text-[18px] text-[var(--color-fg)]">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--color-fg-muted)]">
                    {p.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Common Industry Friction Patterns */}
        <section>
          <h2 className="heading text-[26px] text-[var(--color-fg)]">
            Where Competing Tools Slow Users Down — And How Kaptions Solves Each One
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {COMMON_TRAPS.map((item) => (
              <article
                key={item.trap}
                className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
              >
                <h3 className="heading text-[19px] text-[var(--color-fg)]">
                  {item.trap}
                </h3>
                <p className="mt-3 flex items-start gap-2 text-[13.5px] text-[var(--color-fg-muted)]">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <span>
                    <strong className="text-[var(--color-fg)]">Elsewhere:</strong>{" "}
                    {item.competitors}
                  </span>
                </p>
                <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#0568fd]/20 bg-[#0568fd]/8 px-3.5 py-2.5 text-[13.5px] text-[var(--color-fg)]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0568fd]" />
                  <span>
                    <strong>In Kaptions:</strong> {item.ours}
                  </span>
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Master Side-by-Side Table */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="heading text-[26px] text-[var(--color-fg)]">
                Master Feature &amp; Limit Matrix
              </h2>
              <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
                Side-by-side overview covering free tier limits, watermarks, raw video cloud uploads, and paid entry pricing.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0568fd]/25 bg-[#0568fd]/10 px-3 py-1 text-[12px] font-medium text-[#0568fd]">
              <ShieldCheck className="h-3.5 w-3.5" />
              All comparisons clickable below
            </span>
          </div>

          <div className="mt-5 overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
            <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] bg-[var(--color-bg-subtle)] text-[var(--color-fg)]">
                  <th className="px-4 py-3.5 font-semibold">Platform</th>
                  <th className="px-4 py-3.5 font-semibold">Category</th>
                  <th className="px-4 py-3.5 font-semibold">Free Tier Reality</th>
                  <th className="px-4 py-3.5 font-semibold">Paid Entry Price</th>
                  <th className="px-4 py-3.5 font-semibold">Detailed Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                <tr className="bg-[#0568fd]/8 text-[var(--color-fg)]">
                  <td className="px-4 py-3.5 font-semibold text-[#0568fd]">
                    {SITE_CONFIG.productName} ({SITE_CONFIG.domain})
                  </td>
                  <td className="px-4 py-3.5">Browser Caption Studio</td>
                  <td className="px-4 py-3.5 font-medium">
                    Unlimited 1080p MP4, SRT, VTT &amp; TXT · Zero watermarks · Browser-only video · 120 styles
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#0568fd]">
                    $0 Forever
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href="/app"
                      className="inline-flex items-center gap-1 font-semibold text-[#0568fd] hover:underline"
                    >
                      Open Studio <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>

                {COMPARISONS.map((c) => (
                  <tr key={c.slug} className="hover:bg-[var(--color-bg-subtle)]">
                    <td className="px-4 py-3.5 font-medium text-[var(--color-fg)]">
                      {c.competitor}
                    </td>
                    <td className="px-4 py-3.5">{c.category}</td>
                    <td className="px-4 py-3.5">{c.freeTierSnapshot}</td>
                    <td className="px-4 py-3.5">{c.paidStartingAt}</td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/compare/${c.slug}`}
                        className="inline-flex items-center gap-1 font-medium text-[var(--color-accent)] hover:underline"
                      >
                        Compare <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Filterable Category Breakdown Directory */}
        <section>
          <CompareDirectoryClient />
        </section>
      </div>
    </PublicPageShell>
  );
}
