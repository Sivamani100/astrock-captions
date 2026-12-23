import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import {
  BLOG_AUTHORS,
  BLOG_POSTS,
  getAllBlogCategories,
  getAllBlogTags,
  slugifyCategory,
} from "@/content/blog";
import { COMPARISONS } from "@/content/comparisons";
import { LANGUAGE_GUIDES } from "@/content/languages";
import { USE_CASES } from "@/content/useCases";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  const now = new Date("2026-12-22T00:00:00.000Z");

  const staticPaths = [
    "/",
    "/how-it-works",
    "/features",
    "/features/auto-captions",
    "/features/styles",
    "/features/editor",
    "/features/export",
    "/templates",
    "/learn",
    "/examples",
    "/press",
    "/search",
    "/sitemap",
    "/facts",
    "/questions",
    "/benchmarks",
    "/pricing",
    "/about",
    "/contact",
    "/faq",
    "/security",
    "/use-cases",
    "/help",
    "/troubleshooting",
    "/changelog",
    "/roadmap",
    "/status",
    "/feedback",
    "/blog",
    "/compare",
    "/tools",
    "/tools/srt-to-vtt",
    "/tools/vtt-to-srt",
    "/tools/srt-time-shifter",
    "/tools/srt-to-txt",
    "/tools/srt-editor",
    "/tools/srt-merger",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/shipping-policy",
    "/cookies",
    "/acceptable-use",
    "/copyright",
    "/processors",
    "/data-deletion",
    "/grievance",
    "/accessibility",
  ];

  const dynamicPaths = [
    ...USE_CASES.map((u) => `/use-cases/${u.slug}`),
    ...LANGUAGE_GUIDES.map((l) => `/languages/${l.slug}`),
    ...COMPARISONS.map((c) => `/compare/${c.slug}`),
    ...BLOG_POSTS.filter((p) => p.status === "published").map(
      (p) => `/blog/${p.slug}`
    ),
    ...getAllBlogCategories().map((c) => `/blog/category/${slugifyCategory(c)}`),
    ...getAllBlogTags().map((t) => `/blog/tag/${t}`),
    ...BLOG_AUTHORS.map((a) => `/blog/author/${a.slug}`),
  ];

  return [...staticPaths, ...dynamicPaths].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/pricing" || route === "/features" ? 0.9 : 0.7,
  }));
}
