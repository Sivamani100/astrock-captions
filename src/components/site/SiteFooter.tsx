"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Monitor, Moon, Sun } from "lucide-react";
import { BrandLogoMark } from "@/components/site/SiteHeader";
import { SITE_CONFIG } from "@/config/site";

type ThemeChoice = "light" | "dark" | "system";

export function SiteFooter() {
  const [theme, setTheme] = useState<ThemeChoice>("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("captio_theme");
    if (saved === "dark" || saved === "system" || saved === "light") {
      setTheme(saved);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    window.localStorage.setItem("captio_theme", theme);
    if (theme === "light") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", theme);
    }
  }, [theme]);

  return (
    <footer className="mt-28 pb-4 sm:pb-6 lg:mt-40">
      <div className="container-wide">
        <div className="band rounded-[28px] px-[clamp(24px,5vw,64px)] pt-[clamp(28px,4vw,44px)] pb-[clamp(28px,4vw,44px)] font-footer text-white sm:rounded-[40px]">
          <div className="grid gap-8 text-[14px] tracking-[-0.02em] sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] lg:gap-8">
            <div>
              <Link
                href="/"
                className="flex w-fit items-center gap-2.5 font-medium text-white"
              >
                <BrandLogoMark className="h-6 w-6" />
                {SITE_CONFIG.productName} by {SITE_CONFIG.companyName}
              </Link>
              <p className="mt-4 max-w-[280px] text-white/80">
                Browser audio extraction and word-timed captions for MP4, MOV,
                and WebM videos.
              </p>
              <p className="mt-3 text-[12px] text-white/65">
                {SITE_CONFIG.needsInput.registeredAddress}
              </p>
            </div>

            <nav
              aria-label="Product"
              className="grid content-start justify-items-start gap-2.5"
            >
              <p className="mb-1 font-medium text-white/70">Product</p>
              <Link href="/app" className="transition-colors hover:text-white/70">
                KapnCut App
              </Link>
              <Link href="/signup" className="transition-colors hover:text-white/70">
                Create Account
              </Link>
              <Link href="/how-it-works" className="transition-colors hover:text-white/70">
                How It Works
              </Link>
              <Link href="/features" className="transition-colors hover:text-white/70">
                Features
              </Link>
              <Link href="/pricing" className="transition-colors hover:text-white/70">
                Pricing
              </Link>
              <Link href="/use-cases" className="transition-colors hover:text-white/70">
                Use Cases
              </Link>
            </nav>

            <nav
              aria-label="Tools & Languages"
              className="grid content-start justify-items-start gap-2.5"
            >
              <p className="mb-1 font-medium text-white/70">Languages &amp; Tools</p>
              <Link href="/languages/telugu" className="transition-colors hover:text-white/70">
                Telugu Captions
              </Link>
              <Link href="/languages/hindi" className="transition-colors hover:text-white/70">
                Hindi Captions
              </Link>
              <Link href="/languages/tamil" className="transition-colors hover:text-white/70">
                Tamil Captions
              </Link>
              <Link href="/tools/srt-to-vtt" className="transition-colors hover:text-white/70">
                SRT to VTT Converter
              </Link>
              <Link href="/tools/srt-time-shifter" className="transition-colors hover:text-white/70">
                SRT Time Shifter
              </Link>
              <Link href="/compare" className="transition-colors hover:text-white/70">
                Comparisons
              </Link>
            </nav>

            <nav
              aria-label="Resources & Trust"
              className="grid content-start justify-items-start gap-2.5"
            >
              <p className="mb-1 font-medium text-white/70">Company &amp; Help</p>
              <Link href="/about" className="transition-colors hover:text-white/70">
                About Us
              </Link>
              <Link href="/contact" className="transition-colors hover:text-white/70">
                Contact
              </Link>
              <Link href="/help" className="transition-colors hover:text-white/70">
                Help Centre
              </Link>
              <Link href="/faq" className="transition-colors hover:text-white/70">
                FAQ
              </Link>
              <Link href="/security" className="transition-colors hover:text-white/70">
                Security &amp; Data
              </Link>
              <Link href="/blog" className="transition-colors hover:text-white/70">
                Blog
              </Link>
              <Link href="/status" className="transition-colors hover:text-white/70">
                System Status
              </Link>
              <Link href="/changelog" className="transition-colors hover:text-white/70">
                Changelog
              </Link>
            </nav>

            <nav
              aria-label="Legal & Compliance"
              className="grid content-start justify-items-start gap-2.5"
            >
              <p className="mb-1 font-medium text-white/70">Legal (Drafts)</p>
              <Link href="/privacy" className="transition-colors hover:text-white/70">
                Privacy Policy
              </Link>
              <Link href="/terms" className="transition-colors hover:text-white/70">
                Terms of Service
              </Link>
              <Link href="/refund-policy" className="transition-colors hover:text-white/70">
                Refund &amp; Cancellation
              </Link>
              <Link href="/shipping-policy" className="transition-colors hover:text-white/70">
                Shipping &amp; Delivery
              </Link>
              <Link href="/cookies" className="transition-colors hover:text-white/70">
                Cookie Policy
              </Link>
              <Link href="/processors" className="transition-colors hover:text-white/70">
                Sub-processors
              </Link>
              <Link href="/data-deletion" className="transition-colors hover:text-white/70">
                Data Deletion
              </Link>
              <Link href="/grievance" className="transition-colors hover:text-white/70">
                Grievance Officer
              </Link>
            </nav>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6 text-[13px] text-white/80">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <p>© 2026 {SITE_CONFIG.companyName}. All rights reserved.</p>
              <Link href="/acceptable-use" className="hover:text-white">
                Acceptable Use
              </Link>
              <Link href="/copyright" className="hover:text-white">
                Copyright
              </Link>
              <Link href="/accessibility" className="hover:text-white">
                Accessibility
              </Link>
              <Link href="/roadmap" className="hover:text-white">
                Roadmap
              </Link>
              <Link href="/learn" className="hover:text-white">
                Learn Hub
              </Link>
              <Link href="/templates" className="hover:text-white">
                Style Gallery
              </Link>
              <Link href="/search" className="hover:text-white">
                Search
              </Link>
              <Link href="/sitemap" className="hover:text-white">
                Sitemap
              </Link>
              <Link href="/facts" className="hover:text-white">
                Facts
              </Link>
              <Link href="/questions" className="hover:text-white">
                100 Q&amp;A
              </Link>
              <Link href="/benchmarks" className="hover:text-white">
                Benchmarks
              </Link>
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
                    onClick={() => setTheme(id)}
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
