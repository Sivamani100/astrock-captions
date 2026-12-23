"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { AEO_QUESTIONS, type QuestionGroup } from "@/content/questions";

const GROUPS: readonly ("All" | QuestionGroup)[] = [
  "All",
  "How-To",
  "Best Tool & Comparison",
  "Pricing & Limits",
  "Languages & Scripts",
  "Platforms",
  "Subtitle Formats",
  "Privacy & Compliance",
  "Troubleshooting",
];

export function QuestionsDirectoryClient() {
  const [group, setGroup] = useState<"All" | QuestionGroup>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AEO_QUESTIONS.filter((item) => {
      if (group !== "All" && item.group !== group) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      );
    });
  }, [group, query]);

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-5 sm:p-6">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter 100 questions (e.g. DPDP, Telugu, 500 MB, SRT, YouPI-PG)..."
            data-testid="aeo-search-input"
            className="w-full rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] py-3 pl-11 pr-4 text-[14px] text-[var(--color-fg)]"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                group === g
                  ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                  : "border border-[var(--color-line)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[13px] text-[var(--color-fg-muted)]">
        Showing {filtered.length} of {AEO_QUESTIONS.length} direct answers
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((q) => (
          <article
            key={q.id}
            className="flex flex-col justify-between rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
          >
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-accent)]">
                {q.group}
              </span>
              <h2 className="heading mt-1.5 text-[18px] leading-snug text-[var(--color-fg)]">
                {q.question}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
                {q.answer}
              </p>
            </div>
            <Link
              href={q.href}
              className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-accent)] hover:underline"
            >
              Explore details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
