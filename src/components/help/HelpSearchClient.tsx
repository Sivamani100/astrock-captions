"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { FAQ_ITEMS } from "@/content/faq";
import { HELP_TOPICS } from "@/content/help";

const CATEGORIES = [
  "All",
  "Getting Started",
  "Uploading",
  "Editing",
  "Exporting",
  "Billing",
  "Account & Privacy",
] as const;

export function HelpSearchClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_TOPICS.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return FAQ_ITEMS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-8">
      <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-5 sm:p-6">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-fg-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles (e.g. SRT, VTT, keyterms, rotation, 500 MB)..."
            data-testid="help-search-input"
            className="w-full rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] py-3 pl-11 pr-4 text-[15px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                category === cat
                  ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                  : "border border-[var(--color-line)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredTopics.length === 0 && filteredFaqs.length === 0 ? (
        <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-8 text-center">
          <p className="text-[16px] font-medium text-[var(--color-fg)]">
            No matching guides found for &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
            Check{" "}
            <Link href="/troubleshooting" className="text-[var(--color-accent)] underline">
              Troubleshooting
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="text-[var(--color-accent)] underline">
              send us a support question
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTopics.map((topic) => (
            <section
              key={topic.id}
              className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
            >
              <span className="rounded-full bg-[#0568fd]/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#0568fd]">
                {topic.category}
              </span>
              <h2 className="heading mt-3 text-[20px] text-[var(--color-fg)]">
                {topic.title}
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--color-fg-muted)]">
                {topic.summary}
              </p>
              <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-[14px] text-[var(--color-fg-muted)]">
                {topic.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}

      {filteredFaqs.length > 0 && (
        <div className="space-y-3">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            Matching FAQ Answers
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5"
              >
                <h3 className="font-semibold text-[var(--color-fg)]">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-[14px] text-[var(--color-fg-muted)]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
