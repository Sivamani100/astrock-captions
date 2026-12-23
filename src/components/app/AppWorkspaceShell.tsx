import React from "react";
import Link from "next/link";
import { ArrowRight, LogOut } from "lucide-react";
import { BrandLogoMark } from "@/components/site/SiteHeader";
import { SITE_CONFIG } from "@/config/site";

type AppWorkspaceShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  activeTab?: "projects" | "usage" | "billing" | "settings" | "support" | "admin";
  primaryCta?: { label: string; href: string };
  children: React.ReactNode;
};

const WORKSPACE_TABS = [
  { id: "projects", label: "Projects", href: "/app" },
  { id: "usage", label: "Usage", href: "/app/usage" },
  { id: "billing", label: "Billing", href: "/app/billing" },
  { id: "settings", label: "Settings", href: "/app/settings" },
  { id: "support", label: "Support", href: "/app/support" },
] as const;

export function AppWorkspaceShell({
  eyebrow,
  title,
  description,
  activeTab,
  primaryCta,
  children,
}: AppWorkspaceShellProps) {
  return (
    <div className="landing-shell min-h-screen bg-[var(--color-bg)]">
      {/* Focused Workspace Header — Zero Marketing Menus or Giant Footer */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-line)] bg-[var(--color-bg)]/90 backdrop-blur-md">
        <div className="container-wide flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/app"
              className="flex items-center gap-2 text-[var(--color-fg)]"
            >
              <BrandLogoMark className="h-6 w-6" />
              <span className="heading text-[17px] tracking-[-0.03em]">
                {SITE_CONFIG.productName}
              </span>
            </Link>

            <nav aria-label="Workspace tabs" className="hidden items-center gap-1 md:flex">
              {WORKSPACE_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className={`rounded-[10px] px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                      isActive
                        ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                        : "text-[var(--color-fg-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-fg)]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="inline-flex h-9 items-center gap-1.5 rounded-[11px] bg-[#0568fd] px-3.5 text-[13.5px] font-medium text-white hover:opacity-90"
            >
              App Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                title="Log out"
                className="inline-flex h-9 items-center gap-1.5 rounded-[11px] border border-[var(--color-line-strong)] px-3 text-[13px] font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Scroll-free Mobile Workspace Pills */}
        <div className="container-wide flex gap-1.5 overflow-x-auto border-t border-[var(--color-line)] py-2 md:hidden">
          {WORKSPACE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`shrink-0 rounded-full px-3 py-1 text-[12.5px] font-medium ${
                  isActive
                    ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                    : "bg-[var(--color-card)] text-[var(--color-fg-muted)]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="container-wide py-7 sm:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-line)] pb-6">
          <div>
            {eyebrow && (
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--color-accent)]">
                {eyebrow}
              </p>
            )}
            <h1 className="heading mt-1 text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] tracking-[-0.04em] text-[var(--color-fg)]">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-2xl text-[14px] text-[var(--color-fg-muted)] sm:text-[15px]">
                {description}
              </p>
            )}
          </div>
          {primaryCta && (
            <Link
              href={primaryCta.href}
              className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-[var(--color-fg)] px-4 text-[14px] font-medium text-[var(--color-bg)]"
            >
              {primaryCta.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {children}
      </main>

      <footer className="container-wide mt-12 border-t border-[var(--color-line)] py-6 text-[12px] text-[var(--color-fg-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            {SITE_CONFIG.productName} Workspace ·{" "}
            <Link href="/" className="underline hover:text-[var(--color-fg)]">
              Return to {SITE_CONFIG.domain}
            </Link>
          </span>
          <div className="flex flex-wrap gap-4">
            <Link href="/security" className="hover:text-[var(--color-fg)]">Security</Link>
            <Link href="/privacy" className="hover:text-[var(--color-fg)]">Privacy</Link>
            <Link href="/refund-policy" className="hover:text-[var(--color-fg)]">Refunds</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
