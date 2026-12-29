"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import {
  COMPARISON_CATEGORIES,
  COMPARISONS,
  type ComparisonCategory,
} from "@/content/comparisons";

const CMP_BACKGROUNDS = [
  "/asserts/card-indigo.jpg",
  "/asserts/visual-pipeline.jpg",
  "/asserts/card-emerald.jpg",
  "/asserts/visual-languages.jpg",
] as const;

export function CompareDirectoryClient() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ComparisonCategory
  >("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPARISONS.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.competitor.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="heading text-[22px] text-[var(--color-fg)]">
              Detailed Tool-by-Tool Breakdowns ({COMPARISONS.length} Comparisons)
            </h2>
            <p className="mt-0.5 text-[13.5px] text-[var(--color-fg-muted)]">
              Filter by category or search any editor, subtitle tool, or regional app.
            </p>
          </div>

          <label className="relative block w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter competitors..."
              className="h-10 w-full rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] pl-10 pr-3 text-[13.5px] text-[var(--color-fg)] outline-none focus:border-[#0568fd]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", ...COMPARISON_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === "All"
                ? COMPARISONS.length
                : COMPARISONS.filter((c) => c.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  active
                    ? "bg-[#0568fd] text-white"
                    : "border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-8 text-center text-[14px] text-[var(--color-fg-muted)]">
          No matching competitors found for &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <Link
              key={item.slug}
              href={`/compare/${item.slug}`}
              className="group relative isolate flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white transition-transform hover:-translate-y-0.5"
            >
              <div aria-hidden="true" className="grain absolute inset-0 -z-10">
                <img
                  src={CMP_BACKGROUNDS[idx % CMP_BACKGROUNDS.length]}
                  alt=""
                  className="h-full w-full object-cover opacity-70 transition-transform duration-500 ease-out-expo group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/62 to-black/60" />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white/90 backdrop-blur">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-medium text-[#fde047]">
                    {item.paidStartingAt}
                  </span>
                </div>

                <h3 className="heading mt-4 text-[22px] leading-snug text-white">
                  Kaptions vs {item.competitor}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-white/85">
                  {item.tagline}
                </p>
                <p className="mt-2.5 rounded-xl border border-white/12 bg-black/35 px-3 py-1.5 text-[11.5px] text-white/80">
                  <strong className="text-white">Free tier catch:</strong>{" "}
                  {item.freeTierSnapshot}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#93c5fd] group-hover:underline">
                Read full comparison <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
