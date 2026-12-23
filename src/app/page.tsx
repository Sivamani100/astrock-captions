import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Captions,
  Check,
  Clock,
  FileText,
  Scissors,
  Sparkles,
} from "lucide-react";
import { DitherWaveMark } from "@/components/landing/DitherWaveMark";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { LanguageSpecsSection } from "@/components/landing/LanguagePreviewCard";
import { StudioShowcaseFrame } from "@/components/landing/StudioShowcaseFrame";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { buildSoftwareJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { PLAN_TIERS } from "@/config/plans";
import { FAQ_ITEMS } from "@/content/faq";
import { USE_CASES } from "@/content/useCases";

const KEY_STATS = [
  {
    value: "16 kHz",
    label: "Mono PCM WAV",
    detail: "Extracted locally in a Web Worker using ffmpeg.wasm",
  },
  {
    value: "20–28 s",
    label: "Pause-Split Chunks",
    detail: "Cut at quietest RMS energy window, never over speech",
  },
  {
    value: "3 Styles",
    label: "Canvas Render Presets",
    detail: "Clean outline, yellow Highlight, and 120 ms Pop scale",
  },
  {
    value: "0 MB",
    label: "Video Left Browser",
    detail: "Full MP4/MOV/WebM stays local; only <30 s audio is sent",
  },
] as const;

const MODE_CARDS = [
  {
    badge: "Default",
    title: "Roman",
    pill: "translit",
    heading: "Roman Script",
    description:
      "Transliterates Telugu, Hindi, and Tamil speech into clean Latin text.",
    image: "/asserts/card-indigo.jpg",
  },
  {
    badge: "Bilingual",
    title: "Mixed",
    pill: "codemix",
    heading: "Code-Mixed",
    description:
      "Keeps Indic words in native script while preserving English words intact.",
    image: "/asserts/card-emerald.jpg",
  },
  {
    badge: "Original",
    title: "Native",
    pill: "transcribe",
    heading: "Native Script",
    description:
      "Full Unicode captions shaped crisply across Telugu, Hindi, and Tamil.",
    image: "/asserts/card-sunset.svg",
  },
  {
    badge: "FFmpeg",
    title: "16 kHz",
    pill: "PCM",
    heading: "Pause Chunking",
    description:
      "Splits audio at quiet pauses under 30 s with exact sample offsets.",
    image: "/asserts/card-rose.svg",
  },
] as const;

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Validate Container & Streams",
    detail:
      "Checks MP4, MOV, or WebM headers, verifies audio stream presence, enforces 500 MB / 10 min limits, and reads 9:16 or rotated phone frames.",
  },
  {
    step: "02",
    title: "Extract 16 kHz Mono WAV",
    detail:
      "Mounts video via WORKERFS without duplicating RAM, aligns delayed audio streams to t=0, and cleans up virtual files automatically.",
  },
  {
    step: "03",
    title: "Split at Quietest Pauses",
    detail:
      "Scans 40 ms RMS energy inside each 20–28 s window to split cleanly between words with exact sample-count offsets and zero overlap.",
  },
  {
    step: "04",
    title: "Transcribe via Saaras v4",
    detail:
      "Streams up to 3 chunks concurrently with exponential backoff retries (429/500/503), custom keyterms, and per-chunk retry caching.",
  },
  {
    step: "05",
    title: "Merge & Group Captions",
    detail:
      "Adds exact chunk offsets, trims overlaps, clamps within video duration, and groups by word count, char length, pauses, and punctuation.",
  },
  {
    step: "06",
    title: "Sync Preview, Edit & Export",
    detail:
      "Renders via requestVideoFrameCallback with inline word edits, splits, merges, speed controls, fullscreen, and UTF-8 .srt export.",
  },
] as const;

const STYLE_CARDS = [
  {
    name: "Clean",
    tag: "Preset 01",
    summary: "Crisp white glyphs with dark stroke outline and soft drop shadow.",
    words: [
      { text: "Ee", active: false },
      { text: "video", active: false },
      { text: "lo", active: false },
      { text: "sync", active: false },
    ],
    popActive: false,
  },
  {
    name: "Highlight",
    tag: "Preset 02",
    summary: "Active spoken word illuminates in high-contrast yellow per frame.",
    words: [
      { text: "Ee", active: false },
      { text: "video", active: true },
      { text: "lo", active: false },
      { text: "sync", active: false },
    ],
    popActive: false,
  },
  {
    name: "Pop",
    tag: "Preset 03",
    summary: "Spoken word highlights and smoothly scales up 1.15× over 120 ms.",
    words: [
      { text: "Ee", active: false },
      { text: "video", active: true },
      { text: "lo", active: false },
      { text: "sync", active: false },
    ],
    popActive: true,
  },
] as const;

const FEATURE_CARDS = [
  {
    title: "3 Styles",
    description:
      "Clean outline, yellow word highlight, and 120 ms Pop scale drawn per frame.",
    image: "/asserts/hero-wave.jpg",
    Icon: Sparkles,
  },
  {
    title: "Editor",
    description:
      "Click timestamps to seek, edit words inline, split or merge without drift.",
    image: "/asserts/card-indigo.jpg",
    Icon: Scissors,
  },
  {
    title: "SRT",
    description:
      "Download frame-accurate UTF-8 .srt subtitles ready for any video timeline.",
    image: "/asserts/card-rose.svg",
    Icon: FileText,
  },
] as const;

const TIMELINE_PILL_MASK =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 494' preserveAspectRatio='none'%3E%3Crect x='-60' y='0' width='420' height='158' rx='34'/%3E%3Crect x='370' y='0' width='190' height='158' rx='79'/%3E%3Crect x='570' y='0' width='560' height='158' rx='34'/%3E%3Crect x='1140' y='0' width='360' height='158' rx='34'/%3E%3Crect x='-60' y='168' width='200' height='158' rx='79'/%3E%3Crect x='150' y='168' width='640' height='158' rx='34'/%3E%3Crect x='800' y='168' width='170' height='158' rx='79'/%3E%3Crect x='980' y='168' width='520' height='158' rx='34'/%3E%3Crect x='-60' y='336' width='560' height='158' rx='34'/%3E%3Crect x='510' y='336' width='330' height='158' rx='34'/%3E%3Crect x='850' y='336' width='410' height='158' rx='34'/%3E%3Crect x='1270' y='336' width='230' height='158' rx='34'/%3E%3C/svg%3E\") 0 0 / 100% 100%";

export default function LandingPage() {
  return (
    <div className="landing-shell min-h-screen">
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

            <div className="mx-auto grid max-w-[72rem] justify-items-center gap-5 text-center sm:gap-6">
              <h1
                id="hero-title"
                className="heading text-[clamp(1.95rem,7.8vw,8.75rem)] leading-[0.95] tracking-[-0.05em]"
              >
                <span className="block whitespace-nowrap">Word Captions</span>
                <span className="block whitespace-nowrap">Always In Sync.</span>
              </h1>

              <p className="max-w-[50rem] text-[clamp(0.95rem,1.25vw,1.25rem)] leading-snug font-medium tracking-[-0.02em] text-white/95">
                <span className="sm:whitespace-nowrap">
                  Extract clean audio right in your browser, transcribe with word timings,
                </span>
                <br className="hidden sm:inline" />{" "}
                <span className="sm:whitespace-nowrap">
                  and edit captions frame-by-frame. Zero watermarks, free account sync.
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
                    Open App
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <a
                  href="#pipeline"
                  className="inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-[17px] border-2 border-white bg-transparent px-5 text-[17px] font-semibold tracking-[-0.02em] text-white select-none transition-[background-color,color,border-color,transform] duration-150 hover:bg-white/20 active:translate-y-px"
                >
                  See how it works
                </a>
              </div>

              <p className="text-[15px] font-medium tracking-[-0.01em] text-white/90">
                MP4, MOV and WebM · Telugu, Hindi, Tamil &amp; English
              </p>
            </div>

            <StudioShowcaseFrame />
          </div>
        </section>

        {/* 2. Key Engine Metrics Row */}
        <section aria-label="Engine highlights" className="container-wide pt-10 sm:pt-14">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {KEY_STATS.map((stat) => (
              <li
                key={stat.label}
                className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors duration-200 hover:bg-[var(--color-card-hover)]"
              >
                <p className="heading text-[clamp(2rem,1.5rem+1.6vw,3rem)] leading-none tracking-[-0.03em] text-[var(--color-fg)]">
                  {stat.value}
                </p>
                <p className="mt-3 text-[16px] font-semibold tracking-[-0.02em] text-[var(--color-fg)]">
                  {stat.label}
                </p>
                <p className="mt-1 text-[14px] leading-snug text-[var(--color-fg-muted)]">
                  {stat.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. 4-Card Script & Chunk Showcase */}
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
              Open App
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
                    <span className="flex items-center gap-2.5 text-[clamp(1.75rem,2.4vw,2.625rem)] leading-none font-medium tracking-[-0.04em] drop-shadow-[0_1px_12px_rgba(0,0,0,0.35)]">
                      {card.title}
                      <span className="rounded-[9px] bg-white px-2 py-1 text-[0.66em] font-semibold text-[#0b0b0b]">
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

        {/* 4. 6-Stage Processing Pipeline Grid */}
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
              Six Clean Stages From Upload To SRT.
            </h2>

            <span className="rounded-full border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-4 py-2 text-[14px] font-medium tracking-[-0.01em] text-[var(--color-fg-muted)]">
              Cancellable &amp; resumable per stage
            </span>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PIPELINE_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col justify-between gap-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 transition-colors duration-200 hover:bg-[var(--color-card-hover)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 items-center rounded-full bg-[#0568fd]/12 px-3 font-mono text-[12px] font-semibold text-[#0568fd]">
                    STAGE {item.step}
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

        {/* 5. Interactive Language Samples & Technical Specs */}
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
              Extract Locally.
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

        {/* 7. 3 Canvas Caption Styles Visual Preview */}
        <section
          id="styles"
          aria-labelledby="styles-title"
          className="container-wide section-y"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2
              id="styles-title"
              className="heading max-w-[44rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
            >
              Three Pure Canvas Styles.
            </h2>

            <Link
              href="/app"
              className="inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-[17px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[17px] font-medium tracking-[-0.02em] text-[var(--color-fg)] select-none transition-[background-color,color,border-color,transform] duration-150 hover:bg-[var(--color-bg-overlay)] active:translate-y-px"
            >
              Customize in App
            </Link>
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {STYLE_CARDS.map((card) => (
              <li
                key={card.name}
                className="group flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-5 transition-colors duration-200 hover:bg-[var(--color-card-hover)]"
              >
                <div className="grain relative isolate flex aspect-[16/10] items-end justify-center overflow-hidden rounded-[18px] bg-[#0b0b0b] p-5 text-white">
                  <img
                    src="/asserts/hero-wave.jpg"
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35 transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-[8px] bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white/90">
                    {card.tag}
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-x-2 text-xl font-extrabold tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-2xl">
                    {card.words.map((w, idx) => (
                      <span
                        key={idx}
                        className={
                          w.active
                            ? card.popActive
                              ? "animate-caption-pop inline-block text-[#facc15]"
                              : "text-[#facc15]"
                            : "text-white"
                        }
                      >
                        {w.text}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="px-1 pt-4">
                  <h3 className="text-[19px] font-semibold tracking-[-0.025em] text-[var(--color-fg)]">
                    {card.name}
                  </h3>
                  <p className="mt-1 text-[15px] leading-snug text-[var(--color-fg-muted)]">
                    {card.summary}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 8. Dark CTA Banner */}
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
                  Open App
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="text-[15px] font-medium tracking-[-0.01em] text-white/70">
                Runs in your browser · Exports UTF-8 SRT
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
                Built for Real Timelines
              </p>
              <h2
                id="use-cases-title"
                className="heading mt-2 max-w-[44rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
              >
                Every Aspect Ratio &amp; Workflow.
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
                    <span className="inline-flex items-center rounded-full bg-[#0568fd]/12 px-3 py-1 font-mono text-[12px] font-semibold text-[#0568fd]">
                      {uc.badge} · {uc.recommendedMode}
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

        {/* 11. Transparent Plans Preview */}
        <section
          aria-labelledby="pricing-preview-title"
          className="container-wide section-y"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
                Plans &amp; Direct UPI Checkout
              </p>
              <h2
                id="pricing-preview-title"
                className="heading mt-2 max-w-[46rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
              >
                Choose a plan that fits how you create.
              </h2>
            </div>
            <Link
              href="/pricing"
              className="inline-flex h-[48px] items-center gap-2 rounded-[16px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[16px] font-medium tracking-[-0.02em] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg-overlay)]"
            >
              View all 6 plans &amp; yearly savings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PLAN_TIERS.map((plan) => (
              <li
                key={plan.id}
                className={`flex flex-col justify-between rounded-[24px] border bg-[var(--color-card)] p-6 ${
                  plan.popular ? "border-2 border-[#0568fd]" : "border-[var(--color-line)]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="heading text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
                      {plan.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        plan.popular
                          ? "bg-[#0568fd] text-white"
                          : "bg-[#dfeaff] text-[#0568fd]"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                  <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
                    {plan.headline}
                  </p>
                  <p className="heading mt-5 text-[30px] tracking-[-0.04em] text-[var(--color-fg)]">
                    {plan.monthlyPriceInr}
                    <span className="ml-1 text-[14px] font-medium text-[var(--color-fg-subtle)]">
                      {plan.priceSuffixMonthly}
                    </span>
                  </p>
                  <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
                    {plan.minutesRule} · {plan.watermarkRule}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[var(--color-line)] pt-4 text-[14px] text-[var(--color-fg-muted)]">
                    {plan.features.slice(0, 4).map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0568fd]" strokeWidth={2} />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.ctaHref}
                  className={`mt-6 inline-flex h-[44px] items-center justify-center rounded-[14px] px-4 text-[15px] font-medium transition-opacity hover:opacity-90 ${
                    plan.popular
                      ? "bg-[#0568fd] text-white"
                      : "border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-fg)]"
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 12. Free Subtitle Utilities */}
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
                Convert cues or shift out-of-sync timestamps right in your
                browser using the same tested subtitle parser behind Studio.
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
                  HTML5 video players.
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
                  SRT Timestamp Shifter
                </h3>
                <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
                  Offset every cue forward or backward by positive or negative
                  seconds cleanly.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium text-[var(--color-accent)]">
                Open shifter <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </section>

        {/* 13. Frequently Asked Questions */}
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
                Clear Answers, No Hype.
              </h2>
            </div>
            <Link
              href="/faq"
              className="inline-flex h-[48px] items-center gap-2 rounded-[16px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[16px] font-medium tracking-[-0.02em] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-bg-overlay)]"
            >
              View full FAQ &amp; Help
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
