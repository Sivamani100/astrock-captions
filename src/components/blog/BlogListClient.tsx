"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/content/blog";

const BLOG_CATEGORIES = ["All", "Engineering", "Telugu & Indic", "Guides", "Workflow"] as const;

export function BlogListClient() {
  const [category, setCategory] = useState<string>("All");
  const visible = BLOG_POSTS.filter(
    (p) => category === "All" || p.category === category
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
              category === cat
                ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                : "border border-[var(--color-line)] bg-[var(--color-card)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => {
          const isPublished = post.status === "published";
          return (
            <article
              key={post.slug}
              className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide">
                  <span className="text-[var(--color-accent)]">{post.category}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 ${
                      isPublished
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
                    }`}
                  >
                    {isPublished ? `${post.readTime}` : "Planned Topic"}
                  </span>
                </div>
                <h2 className="heading mt-3 text-[20px] leading-snug text-[var(--color-fg)]">
                  {post.title}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--color-line)] pt-4 text-[13px]">
                <span className="text-[var(--color-fg-subtle)]">{post.publishedAt}</span>
                {isPublished ? (
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-medium text-[var(--color-accent)] hover:underline"
                  >
                    Read article
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className="text-[var(--color-fg-subtle)]">Editorial queue</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
