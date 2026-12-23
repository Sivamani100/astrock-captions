"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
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
      <rect x="2" y="4.5" width="28" height="16.5" rx="5.5" fill="currentColor" />
      <rect
        x="6.5"
        y="9.75"
        width="9"
        height="6"
        rx="3"
        fill="#0568fd"
      />
      <rect
        x="17.5"
        y="9.75"
        width="8"
        height="6"
        rx="3"
        fill="var(--color-bg)"
        opacity="0.9"
      />
      <rect
        x="3.5"
        y="24"
        width="15"
        height="3.5"
        rx="1.75"
        fill="currentColor"
        opacity="0.88"
      />
      <rect
        x="20.5"
        y="24"
        width="8"
        height="3.5"
        rx="1.75"
        fill="#0568fd"
        opacity="0.85"
      />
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
  const [userProfile, setUserProfile] = useState<{
    name: string;
    avatarUrl: string | null;
  } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setFloating(window.scrollY > 14);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();

    const applySessionUser = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) {
        setUserProfile(null);
        return;
      }
      const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
      const { data: prof } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      const name =
        prof?.display_name ||
        (typeof meta.full_name === "string" ? meta.full_name : "") ||
        user.email?.split("@")[0] ||
        "Account";
      const avatarUrl =
        prof?.avatar_url ||
        (typeof meta.avatar_url === "string" ? meta.avatar_url : null) ||
        (typeof meta.picture === "string" ? meta.picture : null);

      setUserProfile({ name, avatarUrl });
    };

    void applySessionUser();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void applySessionUser();
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <header className="site-header" data-floating={floating ? "" : undefined}>
      <div className="site-header-bar">
        <nav className="site-header-nav" aria-label="Main">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              aria-label={`${SITE_CONFIG.productName} home`}
              className="flex items-center gap-2 text-[var(--color-fg)]"
            >
              <BrandLogoMark className="h-6 w-6 sm:h-7 sm:w-7" />
              <span className="heading text-[17px] tracking-[-0.03em] sm:text-[18px]">
                {SITE_CONFIG.productName}
              </span>
            </Link>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex h-9 items-center rounded-[11px] px-3 text-[14.5px] tracking-[-0.02em] text-[var(--color-fg)] transition-colors duration-200 ease-out hover:bg-[var(--color-bg-overlay)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2">
            {userProfile ? (
              <Link
                href="/app"
                data-testid="header-open-app"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--color-fg)] py-1 pl-1.5 pr-3.5 text-[13.5px] font-medium tracking-[-0.02em] text-[var(--color-bg)] transition-opacity duration-150 hover:opacity-90 sm:h-10 sm:pr-4 sm:text-[14.5px]"
              >
                {userProfile.avatarUrl ? (
                  <img
                    src={userProfile.avatarUrl}
                    alt={userProfile.name}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0568fd] text-[10px] font-bold text-white">
                    {userProfile.name[0]?.toUpperCase() ?? "A"}
                  </span>
                )}
                <span>Open App</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/signup"
                data-testid="header-signup-cta"
                className="inline-flex h-9 items-center gap-1.5 rounded-[12px] bg-[var(--color-fg)] px-4 text-[13.5px] font-medium tracking-[-0.02em] text-[var(--color-bg)] transition-opacity duration-150 hover:opacity-90 sm:h-10 sm:px-5 sm:text-[14.5px]"
              >
                <span>Sign up</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
            )}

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
                    className="flex h-10 items-center rounded-[12px] bg-[var(--color-bg-subtle)] px-3 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-overlay)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="col-span-2">
                <Link
                  href={userProfile ? "/app" : "/signup"}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-[12px] bg-[#0568fd] px-3 text-[14px] font-medium text-white"
                >
                  <span>{userProfile ? "Open App" : "Sign up free"}</span>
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
