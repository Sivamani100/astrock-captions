"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Menu, User, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function BrandLogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="5" width="28" height="16" rx="5" fill="currentColor" />
      <rect x="6.5" y="10" width="9" height="6" rx="3" fill="var(--color-bg)" opacity="0.95" />
      <rect x="17.5" y="10" width="8" height="6" rx="3" fill="#facc15" />
      <rect x="5" y="23.5" width="13" height="3.5" rx="1.75" fill="currentColor" opacity="0.85" />
      <rect x="20" y="23.5" width="7" height="3.5" rx="1.75" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Use Cases", href: "/use-cases" },
  { label: "Tools", href: "/tools" },
  { label: "Help", href: "/help" },
] as const;

export function SiteHeader() {
  const [floating, setFloating] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setFloating(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_ev, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <header
      className="site-header"
      data-floating={floating ? "" : undefined}
    >
      <div className="site-header-bar">
        <nav className="site-header-nav" aria-label="Main">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              aria-label={`${SITE_CONFIG.productName} home`}
              className="flex items-center gap-2 text-[var(--color-fg)]"
            >
              <BrandLogoMark className="h-7 w-7" />
              <span className="heading text-[18px] tracking-[-0.03em]">
                {SITE_CONFIG.productName}
              </span>
            </Link>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex h-10 items-center rounded-[11px] px-3 text-[15px] tracking-[-0.02em] text-[var(--color-fg)] transition-colors duration-200 ease-out hover:bg-[var(--color-bg-overlay)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="hidden h-10 items-center rounded-[11px] px-3 text-[14px] font-medium tracking-[-0.01em] text-[var(--color-fg-muted)] transition-colors hover:bg-[var(--color-bg-overlay)] hover:text-[var(--color-fg)] sm:inline-flex"
            >
              Projects
            </Link>

            {userEmail ? (
              <>
                <Link
                  href="/app/settings"
                  title={userEmail}
                  className="hidden h-10 items-center gap-1.5 rounded-[11px] border border-[var(--color-line)] px-3 text-[13px] font-medium text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg-overlay)] md:inline-flex"
                >
                  <User className="h-3.5 w-3.5" />
                  Account
                </Link>
                <form action="/auth/signout" method="post" className="hidden md:inline-flex">
                  <button
                    type="submit"
                    title="Log out"
                    className="inline-flex h-10 items-center gap-1 rounded-[11px] px-2.5 text-[13px] font-medium text-[var(--color-fg-muted)] hover:bg-[var(--color-bg-overlay)] hover:text-[var(--color-fg)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/login"
                className="hidden h-10 items-center rounded-[11px] px-3 text-[14px] font-medium tracking-[-0.01em] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg-overlay)] sm:inline-flex"
              >
                Log in
              </Link>
            )}

            <Link
              href="/studio"
              data-testid="header-open-studio"
              className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-[var(--color-fg)] px-4 text-[15px] font-medium tracking-[-0.02em] text-[var(--color-bg)] transition-opacity duration-150 hover:opacity-90"
            >
              Open Studio
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-[11px] text-[var(--color-fg-muted)] transition-colors duration-150 hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-fg)] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="border-t border-[var(--color-line)] px-4 pb-4 pt-2 lg:hidden">
            <ul className="grid gap-1">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-10 items-center rounded-[11px] px-3 text-[15px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-overlay)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center rounded-[11px] px-3 text-[15px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-overlay)]"
                >
                  Saved Projects (/app)
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
