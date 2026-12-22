"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { BLOG_POSTS } from "@/content/blog";
import { COMPARISONS } from "@/content/comparisons";
import { FAQ_ITEMS } from "@/content/faq";
import { HELP_TOPICS } from "@/content/help";
import { LANGUAGE_GUIDES } from "@/content/languages";
import { USE_CASES } from "@/content/useCases";

type SearchEntry = {
  kind: string;
  title: string;
  description: string;
  href: string;
};

const TOOL_ENTRIES: readonly SearchEntry[] = [
  { kind: "Tool", title: "SRT to WebVTT (.vtt) Converter", description: "Convert SubRip subtitles into WEBVTT format.", href: "/tools/srt-to-vtt" },
  { kind: "Tool", title: "WebVTT (.vtt) to SRT Converter", description: "Convert HTML5 WEBVTT back to .srt.", href: "/tools/vtt-to-srt" },
  { kind: "Tool", title: "SRT Timestamp Shifter", description: "Offset SRT subtitle timings by positive or negative seconds.", href: "/tools/srt-time-shifter" },
  { kind: "Tool", title: "SRT / VTT to Plain Transcript (.txt)", description: "Strip timestamps into clean text.", href: "/tools/srt-to-txt" },
  { kind: "Tool", title: "Browser SRT Editor", description: "Edit SRT cue timings and text lines directly.", href: "/tools/srt-editor" },
  { kind: "Tool", title: "SRT Subtitle Merger", description: "Combine two SRT subtitle files sequentially.", href: "/tools/srt-merger" },
];

export function SiteSearchClient() {
  const [query, setQuery] = useState("");

  const allItems = useMemo<SearchEntry[]>(() => {
    return [
      ...TOOL_ENTRIES,
      ...BLOG_POSTS.filter((p) => p.status === "published").map((p) => ({
        kind: `Blog (${p.category})`,
        title: p.title,
        description: p.excerpt,
        href: `/blog/${p.slug}`,
      })),
      ...HELP_TOPICS.map((h) => ({
        kind: `Help (${h.category})`,
        title: h.title,
        description: h.summary,
        href: "/help",
      })),
      ...FAQ_ITEMS.map((f) => ({
        kind: "FAQ",
        title: f.question,
        description: f.answer,
        href: "/faq",
      })),
      ...USE_CASES.map((u) => ({
        kind: "Use Case",
        title: u.title,
        description: u.summary,
        href: `/use-cases/${u.slug}`,
      })),
      ...LANGUAGE_GUIDES.map((l) => ({
        kind: "Language",
        title: `${l.name} (${l.code}) Captions`,
        description: l.headline,
        href: `/languages/${l.slug}`,
      })),
      ...COMPARISONS.map((c) => ({
        kind: "Comparison",
        title: `KapnCut vs ${c.competitor}`,
        description: c.summary,
        href: `/compare/${c.slug}`,
      })),
    ];
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, tools, Telugu, Hinglish, DPDP, Razorpay, SRT..."
            data-testid="site-search-input"
            className="w-full rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] py-3 pl-11 pr-4 text-[15px] text-[var(--color-fg)]"
          />
        </label>
      </div>

      <p className="text-[13px] text-[var(--color-fg-muted)]">
        Showing {matches.length} result{matches.length === 1 ? "" : "s"}
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        {matches.map((item) => (
          <Link
            key={`${item.href}-${item.title}`}
            href={item.href}
            className="flex flex-col justify-between rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5 hover:bg-[var(--color-card-hover)]"
          >
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
                {item.kind}
              </span>
              <h2 className="heading mt-1.5 text-[18px] text-[var(--color-fg)]">
                {item.title}
              </h2>
              <p className="mt-1 line-clamp-2 text-[14px] text-[var(--color-fg-muted)]">
                {item.description}
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-accent)]">
              Open <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
