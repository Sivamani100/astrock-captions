import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

type PublicPageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  primaryCta?: { label: string; href: string };
  children: React.ReactNode;
};

export function PublicPageShell({
  eyebrow,
  title,
  description,
  primaryCta,
  children,
}: PublicPageShellProps) {
  return (
    <div className="landing-shell min-h-screen">
      <SiteHeader />

      <main className="pt-24 sm:pt-28 lg:pt-32">
        <div className="container-wide">
          <header className="max-w-4xl pb-10 sm:pb-12">
            {eyebrow && (
              <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
                {eyebrow}
              </p>
            )}
            <h1 className="heading mt-2 text-[clamp(2.25rem,5vw,4.75rem)] leading-[0.98] tracking-[-0.045em] text-[var(--color-fg)] text-balance">
              {title}
            </h1>
            {description && (
              <p className="mt-4 max-w-2xl text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-snug text-[var(--color-fg-muted)]">
                {description}
              </p>
            )}
            {primaryCta && (
              <div className="mt-6">
                <Link
                  href={primaryCta.href}
                  className="inline-flex h-[48px] items-center gap-2 rounded-[16px] bg-[var(--color-fg)] px-5 text-[16px] font-medium tracking-[-0.02em] text-[var(--color-bg)] transition-opacity hover:opacity-90"
                >
                  {primaryCta.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </header>

          {children}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
