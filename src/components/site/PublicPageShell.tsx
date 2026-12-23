import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

type PublicPageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  heroImage?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  heroSideVisual?: React.ReactNode;
  children: React.ReactNode;
};

export function PublicPageShell({
  eyebrow,
  title,
  description,
  heroImage = "/asserts/hero-wave.jpg",
  primaryCta,
  secondaryCta,
  heroSideVisual,
  children,
}: PublicPageShellProps) {
  return (
    <div className="landing-shell min-h-screen">
      <SiteHeader />

      <main className="pt-18 sm:pt-24 lg:pt-28">
        <div className="container-wide">
          {/* Concat-style Gradient Visual Hero Banner */}
          <header className="relative isolate mb-10 overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white sm:mb-14 sm:rounded-[36px] sm:p-10 lg:p-12">
            <div aria-hidden="true" className="grain absolute inset-0 -z-10">
              <img
                src={heroImage}
                alt=""
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#041d56]/80 via-[#0b0b0e]/55 to-[#0b0b0e]/80" />
            </div>

            <div
              className={`grid items-center gap-8 ${
                heroSideVisual ? "lg:grid-cols-[1.2fr_0.95fr]" : "max-w-4xl"
              }`}
            >
              <div>
                {eyebrow && (
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium tracking-[0.04em] text-white/95 backdrop-blur">
                    <Sparkles className="h-3.5 w-3.5 text-[#facc15]" />
                    {eyebrow}
                  </p>
                )}

                <h1 className="heading mt-3 text-[clamp(1.85rem,4.4vw,3.75rem)] leading-[1.02] tracking-[-0.045em] text-white text-balance">
                  {title}
                </h1>

                {description && (
                  <p className="mt-3 max-w-2xl text-[15px] leading-snug text-white/85 sm:mt-4 sm:text-[18px]">
                    {description}
                  </p>
                )}

                {(primaryCta || secondaryCta) && (
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {primaryCta && (
                      <Link
                        href={primaryCta.href}
                        className="inline-flex h-[46px] items-center gap-2 rounded-[15px] bg-white px-5 text-[15px] font-medium tracking-[-0.02em] text-[#0b0b0b] transition-colors hover:bg-white/90"
                      >
                        {primaryCta.label}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                    {secondaryCta && (
                      <Link
                        href={secondaryCta.href}
                        className="inline-flex h-[46px] items-center gap-2 rounded-[15px] border border-white/40 bg-white/10 px-5 text-[15px] font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
                      >
                        {secondaryCta.label}
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {heroSideVisual && (
                <div className="rounded-[20px] border border-white/20 bg-black/45 p-4 backdrop-blur-xl sm:p-5">
                  {heroSideVisual}
                </div>
              )}
            </div>
          </header>

          {children}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
