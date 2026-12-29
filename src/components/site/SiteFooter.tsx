"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Monitor, Moon, Sun } from "lucide-react";
import { BrandLogoMark } from "@/components/site/SiteHeader";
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

type ThemeChoice = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "kaptions_theme";

const FEATURE_LINKS = [
  { label: "All Features", href: "/features" },
  { label: "Auto Captions", href: "/features/auto-captions" },
  { label: "Caption Styles & Fonts", href: "/features/styles" },
  { label: "Inline Caption Editor", href: "/features/editor" },
  { label: "Video & Subtitle Export", href: "/features/export" },
] as const;

const TOOL_LINKS = [
  { label: "All Subtitle Tools", href: "/tools" },
  { label: "SRT to WebVTT", href: "/tools/srt-to-vtt" },
  { label: "WebVTT to SRT", href: "/tools/vtt-to-srt" },
  { label: "SRT Time Shifter", href: "/tools/srt-time-shifter" },
  { label: "SRT to Plain Text", href: "/tools/srt-to-txt" },
  { label: "Browser SRT Editor", href: "/tools/srt-editor" },
  { label: "SRT File Merger", href: "/tools/srt-merger" },
] as const;

const RESOURCE_LINKS = [
  { label: "Learn Hub", href: "/learn" },
  { label: "Product Overview", href: "/facts" },
  { label: "Sync & Quality", href: "/benchmarks" },
  { label: "Q&A Directory", href: "/questions" },
  { label: "FAQ", href: "/faq" },
  { label: "Help Centre", href: "/help" },
  { label: "Troubleshooting", href: "/troubleshooting" },
  { label: "Search Site", href: "/search" },
  { label: "Visual Sitemap", href: "/sitemap" },
] as const;

const COMPANY_LINKS = [
  { label: "About Kaptions", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Feedback", href: "/feedback" },
  { label: "Press & Brand Kit", href: "/press" },
  { label: "Changelog", href: "/changelog" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "System Status", href: "/status" },
  { label: "Browser Security", href: "/security" },
] as const;

const POLICY_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Browser Storage", href: "/cookies" },
  { label: "Speech Data Flow", href: "/processors" },
  { label: "Clear Browser Data", href: "/data-deletion" },
  { label: "Acceptable Use", href: "/acceptable-use" },
  { label: "Copyright & Ownership", href: "/copyright" },
  { label: "Grievance Contact", href: "/grievance" },
  { label: "Accessibility", href: "/accessibility" },
] as const;

export function SiteFooter() {
  const [theme, setTheme] = useState<ThemeChoice>("light");

  const blogCategories = getAllBlogCategories();
  const blogTags = getAllBlogTags();

  useEffect(() => {
    const syncFromStorage = () => {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "system" || saved === "light") {
        setTheme(saved);
        const root = document.documentElement;
        if (saved === "light") {
          root.removeAttribute("data-theme");
        } else {
          root.setAttribute("data-theme", saved);
        }
      }
    };
    syncFromStorage();
    window.addEventListener("kaptions-theme-change", syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener("kaptions-theme-change", syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const applyTheme = (next: ThemeChoice) => {
    const root = document.documentElement;
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    if (next === "light") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", next);
    }
    setTheme(next);
    window.dispatchEvent(new Event("kaptions-theme-change"));
  };

  return (
    <footer className="mt-28 pb-4 sm:pb-6 lg:mt-40">
      <div className="container-wide">
        <div className="band rounded-[28px] px-[clamp(22px,4.5vw,60px)] pt-[clamp(28px,4vw,44px)] pb-[clamp(28px,4vw,44px)] font-footer text-white sm:rounded-[40px]">
          {/* Brand Summary + Complete Navigation Columns */}
          <div className="grid gap-8 text-[13.5px] tracking-[-0.015em] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 lg:gap-6">
            <div>
              <Link
                href="/"
                className="flex w-fit items-center gap-2.5 font-medium text-white"
              >
                <BrandLogoMark variant="inverse" className="h-6 w-6" />
                {SITE_CONFIG.productName}
              </Link>
              <p className="mt-3 text-[13px] leading-relaxed text-white/80">
                Free, private browser caption studio. No sign-up, no pricing plans,
                no watermarks, and no cloud storage.
              </p>
              <p className="mt-2.5 text-[12px] text-white/65">
                {SITE_CONFIG.domain}
              </p>

              <div className="mt-4 grid justify-items-start gap-1.5">
                <p className="mb-0.5 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                  Core Pages
                </p>
                <Link href="/" className="transition-colors hover:text-white/70">
                  Home
                </Link>
                <Link href="/app" className="transition-colors hover:text-white/70">
                  Kaptions Studio (/app)
                </Link>
                <Link href="/studio" className="transition-colors hover:text-white/70">
                  Studio Direct (/studio)
                </Link>
                <Link href="/how-it-works" className="transition-colors hover:text-white/70">
                  How It Works
                </Link>
                <Link href="/templates" className="transition-colors hover:text-white/70">
                  Style Gallery (120 Looks)
                </Link>
                <Link href="/examples" className="transition-colors hover:text-white/70">
                  Examples
                </Link>
              </div>
            </div>

            <nav
              aria-label="Features and Use Cases"
              className="grid content-start justify-items-start gap-1.5"
            >
              <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Features &amp; Use Cases
              </p>
              {FEATURE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-white/70"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/use-cases"
                className="mt-2 transition-colors hover:text-white/70"
              >
                All Use Cases
              </Link>
              {USE_CASES.map((u) => (
                <Link
                  key={u.slug}
                  href={`/use-cases/${u.slug}`}
                  className="transition-colors hover:text-white/70"
                >
                  {u.title}
                </Link>
              ))}
            </nav>

            <nav
              aria-label="Languages and Tools"
              className="grid content-start justify-items-start gap-1.5"
            >
              <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Languages
              </p>
              <Link href="/languages" className="transition-colors hover:text-white/70">
                All {LANGUAGE_GUIDES.length} Languages (/languages)
              </Link>
              {LANGUAGE_GUIDES.slice(0, 6).map((l) => (
                <Link
                  key={l.slug}
                  href={`/languages/${l.slug}`}
                  className="transition-colors hover:text-white/70"
                >
                  {l.name} Captions
                </Link>
              ))}
              <p className="mb-1 mt-3 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Subtitle Tools
              </p>
              {TOOL_LINKS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="transition-colors hover:text-white/70"
                >
                  {t.label}
                </Link>
              ))}
            </nav>

            <nav
              aria-label="Blog and Guides"
              className="grid content-start justify-items-start gap-1.5"
            >
              <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Blog &amp; Articles
              </p>
              <Link href="/blog" className="transition-colors hover:text-white/70">
                All Blog Posts
              </Link>
              {BLOG_POSTS.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="text-left leading-snug transition-colors hover:text-white/70"
                >
                  {post.title}
                </Link>
              ))}
              <p className="mb-0.5 mt-2.5 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Categories &amp; Author
              </p>
              {blogCategories.map((cat) => (
                <Link
                  key={cat}
                  href={`/blog/category/${slugifyCategory(cat)}`}
                  className="transition-colors hover:text-white/70"
                >
                  Category: {cat}
                </Link>
              ))}
              {BLOG_AUTHORS.map((author) => (
                <Link
                  key={author.slug}
                  href={`/blog/author/${author.slug}`}
                  className="transition-colors hover:text-white/70"
                >
                  Author: {author.name}
                </Link>
              ))}
            </nav>

            <nav
              aria-label="Resources and Company"
              className="grid content-start justify-items-start gap-1.5"
            >
              <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Resources &amp; Help
              </p>
              {RESOURCE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-white/70"
                >
                  {item.label}
                </Link>
              ))}
              <p className="mb-0.5 mt-2.5 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Company
              </p>
              {COMPANY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-white/70"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <nav
              aria-label="Legal Policies and System Pages"
              className="grid content-start justify-items-start gap-1.5"
            >
              <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Legal &amp; Trust
              </p>
              {POLICY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-white/70"
                >
                  {item.label}
                </Link>
              ))}
              <p className="mb-0.5 mt-2.5 text-[12px] font-semibold uppercase tracking-wider text-white/65">
                Blog Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {blogTags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog/tag/${tag}`}
                    className="rounded-md bg-white/10 px-2 py-0.5 text-[11.5px] text-white/90 transition-colors hover:bg-white/20"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </nav>
          </div>

          {/* Complete 23 Supported Languages Directory */}
          <div className="mt-10 border-t border-white/20 pt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-white/75">
                All {LANGUAGE_GUIDES.length} Supported Speech Languages — Sarvam API ({LANGUAGE_GUIDES.length} Languages)
              </p>
              <Link
                href="/languages"
                className="text-[13px] font-medium text-white underline hover:text-white/80"
              >
                Open Languages Hub (/languages)
              </Link>
            </div>

            <nav
              aria-label="All Supported Languages"
              className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-white/85 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            >
              {LANGUAGE_GUIDES.map((l) => (
                <Link
                  key={l.slug}
                  href={`/languages/${l.slug}`}
                  className="truncate transition-colors hover:text-white hover:underline"
                  title={`${l.name} (${l.nativeName}) · ${l.bcp47}`}
                >
                  {l.name} ({l.bcp47})
                </Link>
              ))}
            </nav>
          </div>

          {/* Complete 55-Page Competitor Comparisons Directory */}
          <div className="mt-10 border-t border-white/20 pt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-white/75">
                All Comparisons — {SITE_CONFIG.productName} vs {COMPARISONS.length} Video &amp; Caption Tools
              </p>
              <Link
                href="/compare"
                className="text-[13px] font-medium text-white underline hover:text-white/80"
              >
                Open Full Comparisons Hub (/compare)
              </Link>
            </div>

            <nav
              aria-label="Competitor Comparisons"
              className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-white/85 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            >
              {COMPARISONS.map((c) => (
                <Link
                  key={c.slug}
                  href={`/compare/${c.slug}`}
                  className="truncate transition-colors hover:text-white hover:underline"
                  title={`Kaptions vs ${c.competitor}`}
                >
                  vs {c.competitor}
                </Link>
              ))}
            </nav>
          </div>

          {/* Bottom Bar: System Utility Routes + Theme Selector */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6 text-[12.5px] text-white/80">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <p>© 2026 {SITE_CONFIG.domain}. Free browser caption studio.</p>
              <Link href="/offline" className="hover:text-white">
                Offline Page
              </Link>
              <Link href="/maintenance" className="hover:text-white">
                Maintenance Notice
              </Link>
              <Link href="/too-many-requests" className="hover:text-white">
                Rate Limit Info
              </Link>
              <Link href="/403" className="hover:text-white">
                Access Notice
              </Link>
              <a href="/sitemap.xml" className="hover:text-white">
                sitemap.xml
              </a>
              <a href="/robots.txt" className="hover:text-white">
                robots.txt
              </a>
              <a href="/.well-known/security.txt" className="hover:text-white">
                security.txt
              </a>
            </div>

            <div
              role="radiogroup"
              aria-label="Theme"
              className="inline-flex items-center gap-0.5 rounded-full bg-white/14 p-1"
            >
              {(
                [
                  { id: "light", label: "Light", Icon: Sun },
                  { id: "dark", label: "Dark", Icon: Moon },
                  { id: "system", label: "System", Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => {
                const checked = theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    aria-label={label}
                    title={label}
                    onClick={() => applyTheme(id)}
                    className={`grid size-8 place-items-center rounded-full transition-colors duration-150 ${
                      checked
                        ? "bg-white text-[#0b0b0b]"
                        : "text-white/80 hover:bg-white/14 hover:text-white"
                    }`}
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wordmark-box mt-[clamp(32px,5vw,56px)]" aria-hidden="true">
            <p className="wordmark">{SITE_CONFIG.productName}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
