import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandLogoMark } from "@/components/site/SiteHeader";
import { SITE_CONFIG } from "@/config/site";

type AuthPageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

export function AuthPageShell({
  eyebrow,
  title,
  description,
  children,
}: AuthPageShellProps) {
  return (
    <div className="landing-shell min-h-screen bg-[var(--color-bg)]">
      {/* Focused Auth Header — Zero Marketing Nav */}
      <header className="border-b border-[var(--color-line)] bg-[var(--color-bg)]">
        <div className="container-wide flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-[var(--color-fg)]"
          >
            <BrandLogoMark className="h-6 w-6" />
            <span className="heading text-[18px] tracking-[-0.03em]">
              {SITE_CONFIG.productName}
            </span>
          </Link>

          <div className="flex items-center gap-2 text-[13px]">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 font-medium text-[var(--color-fg-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-fg)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
        </div>
      </header>

      <main className="container-wide py-8 sm:py-12">
        <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Visual Concat Card */}
          <div className="grain relative isolate flex flex-col justify-between overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white sm:rounded-[32px] sm:p-8">
            <img
              src="/asserts/visual-security.jpg"
              alt=""
              className="absolute inset-0 -z-10 h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/30" />

            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-[#facc15]" />
              {eyebrow}
            </div>

            <div className="mt-8 space-y-3 lg:mt-20">
              <h1 className="heading text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.04em]">
                {title}
              </h1>
              <p className="text-[14px] leading-relaxed text-white/85">
                {description}
              </p>

              <div className="mt-4 rounded-[16px] border border-white/20 bg-white/10 p-3.5 text-[12px] text-white/90 backdrop-blur-md">
                <p className="font-semibold text-[#facc15]">
                  Raw Video Stays Local
                </p>
                <p className="mt-0.5 text-white/80">
                  Supabase Auth &amp; Row-Level Security protect saved captions,
                  preferences, and monthly minutes cleanly across devices.
                </p>
              </div>
            </div>
          </div>

          {/* Auth Card Slot */}
          <div className="flex flex-col justify-center">{children}</div>
        </div>
      </main>
    </div>
  );
}
