"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const THEME_STORAGE_KEY = "kaptions_theme";

export function BrandLogoMark({
  className = "h-7 w-7",
  variant = "brand",
}: {
  className?: string;
  variant?: "brand" | "inverse";
}) {
  const gradId = useId();
  const isInverse = variant === "inverse";
  const fgColor = isInverse ? "#0568fd" : "#ffffff";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {!isInverse && (
        <defs>
          <linearGradient
            id={gradId}
            x1="2"
            y1="2"
            x2="30"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#267cff" />
            <stop offset="55%" stopColor="#0568fd" />
            <stop offset="100%" stopColor="#0342b8" />
          </linearGradient>
        </defs>
      )}
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8.5"
        fill={isInverse ? "#ffffff" : `url(#${gradId})`}
      />
      {!isInverse && (
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="8"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
      )}
      <rect x="9.6" y="6.2" width="3.6" height="14" rx="1.8" fill={fgColor} />
      <path
        d="M20.6 8L11.8 13.2L20.6 18.4"
        stroke={fgColor}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="8.8"
        y="22.5"
        width="8.4"
        height="3.2"
        rx="1.6"
        fill={isInverse ? "#0568fd" : "#facc15"}
      />
      <rect
        x="18.8"
        y="22.5"
        width="4.4"
        height="3.2"
        rx="1.6"
        fill={fgColor}
        fillOpacity={isInverse ? 0.35 : 0.72}
      />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Styles", href: "/templates" },
  { label: "Languages", href: "/languages" },
  { label: "Use Cases", href: "/use-cases" },
  { label: "Tools", href: "/tools" },
  { label: "Blog", href: "/blog" },
  { label: "Help", href: "/help" },
] as const;

function readEffectiveDark(): boolean {
  if (typeof window === "undefined") return false;
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "dark") return true;
  if (saved === "system") {
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  }
  return false;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [floating, setFloating] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setFloating(window.scrollY > 14);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const syncTheme = () => setIsDark(readEffectiveDark());
    syncTheme();
    window.addEventListener("kaptions-theme-change", syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      window.removeEventListener("kaptions-theme-change", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    const root = document.documentElement;
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    if (next === "light") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", next);
    }
    setIsDark(next === "dark");
    window.dispatchEvent(new Event("kaptions-theme-change"));
  };

  return (
    <header className="site-header" data-floating={floating ? "" : undefined}>
      <div className="site-header-bar">
        <nav className="site-header-nav" aria-label="Main">
          <div className="flex min-w-0 items-center gap-3 xl:gap-5">
            <Link
              href="/"
              aria-label={`${SITE_CONFIG.productName} home`}
              className="flex shrink-0 items-center gap-2 text-[var(--color-fg)]"
            >
              <BrandLogoMark className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
              <span className="heading text-[17px] tracking-[-0.03em] sm:text-[18px]">
                {SITE_CONFIG.productName}
              </span>
            </Link>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {NAV_LINKS.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex h-9 items-center whitespace-nowrap rounded-[11px] px-2.5 text-[14px] tracking-[-0.02em] transition-colors duration-200 ease-out xl:px-3 xl:text-[14.5px] ${
                        active
                          ? "bg-[var(--color-bg-subtle)] font-medium text-[#0568fd]"
                          : "text-[var(--color-fg)] hover:bg-[var(--color-bg-overlay)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#0568fd]/20 bg-[#0568fd]/8 px-3 py-1 text-[12px] font-medium whitespace-nowrap text-[#0568fd] xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0568fd]" />
              100% Free
            </span>

            <Link
              href="/search"
              aria-label="Search Kaptions"
              title="Search Kaptions"
              className="hidden h-9 w-9 items-center justify-center rounded-[11px] text-[var(--color-fg)] transition-colors duration-150 hover:bg-[var(--color-bg-overlay)] sm:flex"
            >
              <Search className="h-4 w-4" strokeWidth={1.85} />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
              className="hidden h-9 w-9 items-center justify-center rounded-[11px] text-[var(--color-fg)] transition-colors duration-150 hover:bg-[var(--color-bg-overlay)] sm:flex"
            >
              {isDark ? (
                <Sun className="h-4 w-4" strokeWidth={1.85} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.85} />
              )}
            </button>

            <Link
              href="/app"
              data-testid="header-open-app"
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[var(--color-fg)] px-4 text-[13.5px] font-medium tracking-[-0.02em] text-[var(--color-bg)] transition-opacity duration-150 hover:opacity-90 sm:h-10 sm:px-5 sm:text-[14.5px]"
            >
              <span>Open Studio</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-[11px] text-[var(--color-fg)] transition-colors duration-150 hover:bg-[var(--color-bg-overlay)] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="border-t border-[var(--color-line)] px-4 pb-4 pt-3 lg:hidden">
            <ul className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center justify-center rounded-[12px] bg-[var(--color-bg-subtle)] px-3 text-center text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-overlay)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/search"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-[12px] bg-[var(--color-bg-subtle)] px-3 text-center text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-overlay)]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search</span>
                </Link>
              </li>
              <li className="col-span-2">
                <Link
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-[12px] bg-[#0568fd] px-3 text-[14px] font-medium text-white"
                >
                  <span>Open Studio Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
