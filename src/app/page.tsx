import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Captions,
  Clock,
  FileText,
  Scissors,
  Sparkles,
} from "lucide-react";
import { AnimatedHeroSeconds } from "@/components/landing/AnimatedHeroSeconds";
import { DitherWaveMark } from "@/components/landing/DitherWaveMark";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { LanguageSpecsSection } from "@/components/landing/LanguagePreviewCard";
import { StudioShowcaseFrame } from "@/components/landing/StudioShowcaseFrame";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import {
  buildOrganizationAndWebSiteJsonLd,
  buildSoftwareJsonLd,
  JsonLd,
} from "@/components/seo/JsonLd";
import { BRAND_ENTITY_SUMMARY, buildPageMetadata } from "@/config/site";
import { FAQ_ITEMS } from "@/content/faq";
import { USE_CASES } from "@/content/useCases";

export const metadata: Metadata = buildPageMetadata({
  title: "Kaptions: Free Browser Video Caption Generator (Kaptions.in)",
  description: BRAND_ENTITY_SUMMARY,
  path: "/",
});

const KEY_HIGHLIGHTS = [
  {
    value: "100% Free",
    label: "No Limits or Plans",
    detail: "Everything is unlocked with no time caps, quotas, or paywalls",
  },
  {
    value: "Browser Only",
    label: "Private by Design",
    detail: "Your videos and saved drafts stay right on your device",
  },
  {
    value: "120 Styles",
    label: "Live Caption Templates",
    detail: "Clean minimal, glass pills, editorial serifs, and animated pop styles",
  },
  {
    value: "No Watermark",
    label: "Ready-to-Share Exports",
    detail: "Download captioned MP4 videos, SRT, WebVTT, or plain text",
  },
] as const;

const MODE_CARDS = [
  {
    badge: "Default",
    title: "Roman",
    pill: "English letters",
    heading: "Roman Script",
    description:
      "Writes Telugu, Hindi, and Tamil speech clearly in English letters.",
    image: "/asserts/card-indigo.jpg",
  },
  {
    badge: "Bilingual",
    title: "Mixed",
    pill: "Both scripts",
    heading: "Mixed Script",
    description:
      "Keeps regional words in native script while keeping English words in English.",
    image: "/asserts/card-emerald.jpg",
  },
  {
    badge: "Original",
    title: "Native",
    pill: "Unicode",
    heading: "Native Script",
    description:
      "Clean, readable captions in Telugu, Hindi, Tamil, and English script.",
    image: "/asserts/card-sunset.svg",
  },
  {
    badge: "Free",
    title: "Export",
    pill: "MP4 & SRT",
    heading: "Clean Downloads",
    description:
      "Save captioned HD videos and subtitle files with zero watermarks.",
    image: "/asserts/card-rose.svg",
  },
] as const;

const SIMPLE_STEPS = [
  {
    step: "01",
    title: "Drop Your Video",
    detail:
      "Choose any MP4, MOV, or WebM clip directly from your device with no upload limits.",
  },
  {
    step: "02",
    title: "Pick Language & Script",
    detail:
      "Select Auto or any of 23 supported languages across Roman, Mixed, or Native script.",
  },
  {
    step: "03",
    title: "Automatic Word Timing",
    detail:
      "Every spoken word is matched accurately to the exact moment it is spoken.",
  },
  {
    step: "04",
    title: "Choose a Caption Style",
    detail:
      "Browse 120 ready-to-use templates, 36 fonts, custom colors, and 15 word animations.",
  },
  {
    step: "05",
    title: "Edit Lines Inline",
    detail:
      "Click any word or line to fix spelling, split captions, or merge lines cleanly.",
  },
  {
    step: "06",
    title: "Download & Share",
    detail:
      "Export a captioned MP4 video or subtitle files right in your browser for free.",
  },
] as const;

const FEATURE_CARDS = [
  {
    title: "Styles",
    description:
      "120 clean caption templates, 36 Google fonts, custom colors, and smooth word animations.",
    image: "/asserts/hero-wave.jpg",
    Icon: Sparkles,
  },
  {
    title: "Editor",
    description:
      "Jump to any timestamp, fix spelling inline, and split or merge captions easily.",
    image: "/asserts/card-indigo.jpg",
    Icon: Scissors,
  },
  {
    title: "Export",
    description:
      "Download HD captioned MP4 videos, SRT, WebVTT, or plain text with no watermark.",
    image: "/asserts/card-rose.svg",
    Icon: FileText,
  },
] as const;

const TIMELINE_PILL_MASK =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 494' preserveAspectRatio='none'%3E%3Crect x='-60' y='0' width='420' height='158' rx='34'/%3E%3Crect x='370' y='0' width='190' height='158' rx='79'/%3E%3Crect x='570' y='0' width='560' height='158' rx='34'/%3E%3Crect x='1140' y='0' width='360' height='158' rx='34'/%3E%3Crect x='-60' y='168' width='200' height='158' rx='79'/%3E%3Crect x='150' y='168' width='640' height='158' rx='34'/%3E%3Crect x='800' y='168' width='170' height='158' rx='79'/%3E%3Crect x='980' y='168' width='520' height='158' rx='34'/%3E%3Crect x='-60' y='336' width='560' height='158' rx='34'/%3E%3Crect x='510' y='336' width='330' height='158' rx='34'/%3E%3Crect x='850' y='336' width='410' height='158' rx='34'/%3E%3Crect x='1270' y='336' width='230' height='158' rx='34'/%3E%3C/svg%3E\") 0 0 / 100% 100%";

export default function LandingPage() {
  return (
    <div className="landing-shell min-h-screen">
      <JsonLd data={buildOrganizationAndWebSiteJsonLd()} />
      <JsonLd data={buildSoftwareJsonLd()} />
      <SiteHeader />

      <main className="pt-18 sm:pt-22 min-[80rem]:pt-[calc(4rem+clamp(2rem,3vw,3.5rem))]">
        {/* 1. Hero Box (Strictly 2-line title) */}
        <section aria-labelledby="hero-title" className="container-wide">
          <div className="relative isolate overflow-hidden rounded-[24px] bg-[#0568fd] px-5 pt-10 text-white sm:rounded-[40px] sm:px-12 sm:pt-20">
            <div aria-hidden="true" className="grain absolute inset-0 -z-10">
              <img
                src="/asserts/hero-wave.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mx-auto grid max-w-[82rem] justify-items-center gap-5 text-center sm:gap-6">
              <h1
                id="hero-title"
                className="heading text-[clamp(1.28rem,5.4vw,6.0rem)] leading-[0.98] tracking-[-0.045em]"
              >
                <span className="block whitespace-nowrap">Generate Captions</span>
                <span className="block whitespace-nowrap">
                  in <AnimatedHeroSeconds /> by Kaptions
                </span>
              </h1>

              <p className="max-w-[50rem] text-[clamp(0.95rem,1.25vw,1.25rem)] leading-snug font-medium tracking-[-0.02em] text-white/95">
                <span className="sm:whitespace-nowrap">
                  Generate word-timed captions right in your browser, style every line,
                </span>
                <br className="hidden sm:inline" />{" "}
                <span className="sm:whitespace-nowrap">
                  and export clean videos or subtitles — 100% free with no limits.
                </span>
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                <div className="inline-flex h-[50px] items-stretch rounded-[17px] bg-white text-[#0b0b0b]">
                  <span
                    aria-hidden="true"
                    className="grid aspect-square place-items-center rounded-l-[17px]"
                  >
                    <Captions className="h-5 w-5" />
                  </span>
                  <span aria-hidden="true" className="my-3 w-px bg-[#0b0b0b]/20" />
                  <Link
                    href="/app"
                    data-testid="hero-open-studio"
                    className="flex items-center gap-2 rounded-r-[17px] pl-4 pr-5 text-[17px] font-medium tracking-[-0.02em] transition-colors duration-150 hover:bg-[#0b0b0b]/10"
                  >
                    Open Studio Free
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <a
                  href="#how-it-works"
                  className="inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-[17px] border-2 border-white bg-transparent px-5 text-[17px] font-semibold tracking-[-0.02em] text-white select-none transition-[background-color,color,border-color,transform] duration-150 hover:bg-white/20 active:translate-y-px"
                >
                  See how it works
                </a>
              </div>

              <p className="text-[15px] font-medium tracking-[-0.01em] text-white/90">
                No sign-up · No watermarks · 22 Indian Languages + English
              </p>
            </div>

            <StudioShowcaseFrame />
          </div>
        </section>

        {/* 2. Key Highlights Row */}
        <section aria-label="Highlights" className="container-wide pt-10 sm:pt-14">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {KEY_HIGHLIGHTS.map((item) => (
              <li
                key={item.label}
                className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors duration-200 hover:bg-[var(--color-card-hover)]"
              >
                <p className="heading text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-none tracking-[-0.03em] text-[var(--color-fg)]">
                  {item.value}
                </p>
                <p className="mt-3 text-[16px] font-semibold tracking-[-0.02em] text-[var(--color-fg)]">
                  {item.label}
                </p>
                <p className="mt-1 text-[14px] leading-snug text-[var(--color-fg-muted)]">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. 4-Card Script & Export Showcase */}
        <section id="modes" aria-labelledby="modes-title" className="container-wide section-y">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2
              id="modes-title"
              className="heading max-w-[44rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
            >
              Pick Your Script. Keep Every Beat.
            </h2>

            <Link
              href="/app"
              data-testid="modes-open-studio"
              className="inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-[17px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[17px] font-medium tracking-[-0.02em] text-[var(--color-fg)] select-none transition-[background-color,color,border-color,transform] duration-150 hover:bg-[var(--color-bg-overlay)] active:translate-y-px"
            >
              Open Studio
            </Link>
          </div>

          <ul className="mt-10 grid gap-x-4 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {MODE_CARDS.map((card) => (
              <li key={card.heading}>
                <Link href="/app" className="group block">
                  <span className="grain relative isolate grid aspect-[4/3] place-items-center overflow-hidden rounded-[24px] bg-[#0b0b0b] text-white">
                    <img
                      src={card.image}
                      alt=""
                      className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-black/15"
                    />
                    <span className="flex items-center gap-2.5 text-[clamp(1.6rem,2.2vw,2.4rem)] leading-none font-medium tracking-[-0.04em] drop-shadow-[0_1px_12px_rgba(0,0,0,0.35)]">
                      {card.title}
                      <span className="rounded-[9px] bg-white px-2 py-1 text-[0.55em] font-semibold text-[#0b0b0b]">
                        {card.pill}
                      </span>
                    </span>
                    <span className="absolute top-4 left-4 rounded-[9px] bg-black/45 px-2.5 py-1.5 text-[13px] leading-none font-medium">
                      {card.badge}
                    </span>
                  </span>

                  <span className="mt-4 block text-[19px] font-semibold tracking-[-0.025em] text-[var(--color-fg)]">
                    {card.heading}
                  </span>
                  <span className="mt-1 block max-w-[24rem] text-[16px] leading-snug tracking-[-0.01em] text-[var(--color-fg-muted)]">
                    {card.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Simple Workflow Grid */}
        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="container-wide section-y"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2
              id="how-title"
              className="heading max-w-[46rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
            >
              Six Simple Steps From Video To Captions.
            </h2>

            <span className="rounded-full border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-4 py-2 text-[14px] font-medium tracking-[-0.01em] text-[var(--color-fg-muted)]">
              100% free in your browser
            </span>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SIMPLE_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col justify-between gap-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors duration-200 hover:bg-[var(--color-card-hover)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 items-center rounded-full bg-[#0568fd]/12 px-3 font-mono text-[12px] font-semibold text-[#0568fd]">
                    STEP {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-[19px] font-semibold tracking-[-0.025em] text-[var(--color-fg)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-snug text-[var(--color-fg-muted)]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. Interactive Language Samples & Simple Promise */}
        <LanguageSpecsSection />

        {/* 6. Timeline Pill Mosaic Section */}
        <section
          id="pipeline"
          aria-labelledby="pipeline-title"
          className="section-y grid gap-10 lg:gap-16"
        >
          <div className="container-wide">
            <h2
              id="pipeline-title"
              className="heading text-[clamp(2.75rem,6.6vw,7.5rem)] leading-[0.95] tracking-[-0.05em] text-balance"
            >
              Stay Private.
              <br />
              Sync Every Word.
            </h2>
          </div>

          <div aria-hidden="true" className="flex justify-center overflow-hidden">
            <div
              className="grain relative w-full min-w-[56rem] shrink-0"
              style={{
                aspectRatio: "1440 / 494",
                WebkitMask: TIMELINE_PILL_MASK,
                mask: TIMELINE_PILL_MASK,
              }}
            >
              <img
                src="/asserts/hero-wave.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Dark CTA Banner */}
        <section aria-labelledby="cta-title" className="container-wide section-y">
          <div className="grid items-center gap-x-8 gap-y-8 overflow-hidden rounded-[28px] bg-[#0b0b0b] px-6 pt-10 text-white sm:grid-cols-[1fr_auto] sm:rounded-[40px] sm:px-12 sm:pt-14 xl:h-[clamp(20rem,27vw,30rem)] xl:grid-cols-[auto_1fr_auto] xl:grid-rows-[100%] xl:pt-0">
            <h2
              id="cta-title"
              className="heading text-[clamp(2.75rem,6.6vw,7.5rem)] leading-[0.95] tracking-[-0.05em] text-balance"
            >
              Caption
              <br />
              Today
            </h2>

            <div className="grid justify-items-start gap-4 xl:order-last">
              <div className="inline-flex h-[50px] items-stretch rounded-[17px] bg-white text-[#0b0b0b]">
                <span
                  aria-hidden="true"
                  className="grid aspect-square place-items-center rounded-l-[17px]"
                >
                  <Captions className="h-5 w-5" />
                </span>
                <span aria-hidden="true" className="my-3 w-px bg-[#0b0b0b]/20" />
                <Link
                  href="/app"
                  data-testid="banner-open-studio"
                  className="flex items-center gap-2 rounded-r-[17px] pl-4 pr-5 text-[17px] font-medium tracking-[-0.02em] transition-colors duration-150 hover:bg-[#0b0b0b]/10"
                >
                  Open Studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="text-[15px] font-medium tracking-[-0.01em] text-white/70">
                Browser-only · Fully free with no limits
              </p>
            </div>

            <div className="flex h-60 items-end justify-self-center sm:col-span-2 xl:col-span-1 xl:h-full">
              <DitherWaveMark />
            </div>
          </div>
        </section>

        {/* 9. 3 Frosted-Glass Feature Cards */}
        <section
          id="features"
          aria-label="Core capabilities"
          className="container-wide pt-2"
        >
          <ul className="grid gap-2 md:grid-cols-3">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.Icon;
              return (
                <li key={card.title}>
                  <Link
                    href="/app"
                    className="group grain relative isolate flex h-full min-h-[16rem] flex-col justify-between gap-10 overflow-hidden rounded-[28px] bg-[#0b0b0b] p-6 text-white sm:rounded-[40px] sm:p-8 lg:min-h-[22rem]"
                  >
                    <img
                      src={card.image}
                      alt=""
                      className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105 motion-reduce:transition-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-[inherit] bg-gradient-to-t from-black/45 via-black/15 to-black/10 shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.32),inset_0_2px_2px_rgba(255,255,255,0.5),inset_0_-1px_2px_rgba(255,255,255,0.3),inset_0_0_32px_rgba(255,255,255,0.28)] backdrop-blur-xl backdrop-saturate-150 transition-colors duration-500 group-hover:from-black/30 group-hover:via-black/10 group-hover:to-black/5 motion-reduce:transition-none"
                    />

                    <span className="flex items-center justify-between">
                      <Icon className="h-6 w-6" strokeWidth={1.75} />
                      <ArrowRight
                        className="h-6 w-6 transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
                        strokeWidth={2}
                      />
                    </span>

                    <span className="grid gap-3">
                      <span className="relative z-10 text-[clamp(1.625rem,3.4vw,3.5rem)] leading-none font-semibold tracking-[-0.05em]">
                        {card.title}
                      </span>
                      <span className="max-w-[24rem] text-[17px] leading-snug font-medium tracking-[-0.015em] text-balance md:min-h-[2lh]">
                        {card.description}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 10. Creator Workflows & Use Cases */}
        <section
          aria-labelledby="use-cases-title"
          className="container-wide section-y"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
                Built for Real Creators
              </p>
              <h2
                id="use-cases-title"
                className="heading mt-2 max-w-[44rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
              >
                Every Video Format &amp; Workflow.
              </h2>
            </div>
            <Link
              href="/use-cases"
              className="inline-flex h-[48px] items-center gap-2 rounded-[16px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[16px] font-medium tracking-[-0.02em] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg-overlay)]"
            >
              All use cases
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.slice(0, 3).map((uc) => (
              <li key={uc.slug}>
                <Link
                  href={`/use-cases/${uc.slug}`}
                  className="flex h-full flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors duration-200 hover:bg-[var(--color-card-hover)]"
                >
                  <div>
                    <span className="inline-flex items-center rounded-full bg-[#0568fd]/12 px-3 py-1 text-[12px] font-semibold text-[#0568fd]">
                      {uc.badge}
                    </span>
                    <h3 className="heading mt-4 text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
                      {uc.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
                      {uc.summary}
                    </p>
                  </div>
                  <p className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--color-accent)]">
                    Read workflow guide
                    <ArrowRight className="h-4 w-4" />
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 11. Free Subtitle Utilities */}
        <section
          aria-labelledby="tools-strip-title"
          className="container-wide section-y"
        >
          <div className="grid gap-4 rounded-[28px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:rounded-[32px] sm:p-10 lg:grid-cols-[1.2fr_1fr_1fr]">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-accent)]">
                Browser Utilities
              </p>
              <h2
                id="tools-strip-title"
                className="heading mt-2 text-[28px] leading-tight tracking-[-0.04em] text-[var(--color-fg)] sm:text-[34px]"
              >
                Free Instant Subtitle Tools
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
                Convert subtitle files or adjust timings right in your browser —
                instant and free.
              </p>
            </div>

            <Link
              href="/tools/srt-to-vtt"
              className="flex flex-col justify-between rounded-[20px] border border-[var(--color-line)] bg-[var(--color-bg)] p-5 transition-colors hover:border-[var(--color-line-strong)]"
            >
              <div>
                <FileText className="h-5 w-5 text-[var(--color-accent)]" />
                <h3 className="heading mt-3 text-[19px] text-[var(--color-fg)]">
                  SRT to WebVTT Converter
                </h3>
                <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
                  Turn SubRip `.srt` subtitles into clean `WEBVTT` files for
                  web video players.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium text-[var(--color-accent)]">
                Open converter <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/tools/srt-time-shifter"
              className="flex flex-col justify-between rounded-[20px] border border-[var(--color-line)] bg-[var(--color-bg)] p-5 transition-colors hover:border-[var(--color-line-strong)]"
            >
              <div>
                <Clock className="h-5 w-5 text-[var(--color-accent)]" />
                <h3 className="heading mt-3 text-[19px] text-[var(--color-fg)]">
                  SRT Time Shifter
                </h3>
                <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
                  Move every subtitle cue earlier or later cleanly in one step.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium text-[var(--color-accent)]">
                Open shifter <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>

        {/* 12. Frequently Asked Questions */}
        <section
          aria-labelledby="home-faq-title"
          className="container-wide section-y"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
                Common Questions
              </p>
              <h2
                id="home-faq-title"
                className="heading mt-2 text-[clamp(2rem,3.6vw,3.5rem)] leading-[1] tracking-[-0.045em]"
              >
                Clear Answers, Kept Simple.
              </h2>
            </div>
            <Link
              href="/faq"
              className="inline-flex h-[48px] items-center gap-2 rounded-[16px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[16px] font-medium tracking-[-0.02em] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg-overlay)]"
            >
              Full FAQ &amp; Help
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS.slice(0, 6)} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
