"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const SAMPLES = {
  "te-IN": {
    label: "Telugu",
    translit: "Ee video lo Telugu mariyu English captions sync lo unnai.",
    codemix: "ఈ video లో Telugu మరియు English captions sync లో ఉన్నాయి.",
    transcribe: "ఈ వీడియోలో తెలుగు మరియు ఇంగ్లీష్ క్యాప్షన్స్ సింక్‌లో ఉన్నాయి.",
  },
  "hi-IN": {
    label: "Hindi",
    translit: "Is video mein har shabd bilkul sahi samay par aata hai.",
    codemix: "इस video में हर word बिल्कुल perfect timing पर आता है।",
    transcribe: "इस वीडियो में हर शब्द बिल्कुल सही समय पर आता है।",
  },
  "ta-IN": {
    label: "Tamil",
    translit: "Indha video la Tamil captions sariyaana nerathula varum.",
    codemix: "இந்த video வில் Tamil மற்றும் English captions sync ஆகும்.",
    transcribe: "இந்த வீடியோவில் தமிழ் வசனங்கள் சரியான நேரத்தில் வரும்.",
  },
  "en-IN": {
    label: "English",
    translit: "Every spoken word highlights cleanly as you speak.",
    codemix: "Every spoken word highlights cleanly as you speak.",
    transcribe: "Every spoken word highlights cleanly as you speak.",
  },
} as const;

type SampleLang = keyof typeof SAMPLES;
type SampleMode = "translit" | "codemix" | "transcribe";

const MODE_LABELS: ReadonlyArray<{ id: SampleMode; label: string }> = [
  { id: "translit", label: "Roman" },
  { id: "codemix", label: "Mixed" },
  { id: "transcribe", label: "Native" },
];

const SIMPLE_HIGHLIGHTS = [
  "Completely free — no plans, no paywalls, and no account needed",
  "Runs inside your browser — videos never leave your device",
  "No file size, video length, or project count limits",
  "No watermarks on exported videos or subtitle files",
  "Supports MP4, MOV, and WebM across portrait, wide, and square clips",
  "Download captioned MP4 videos, SRT, WebVTT, or plain text",
] as const;

export function LanguageSpecsSection() {
  const [lang, setLang] = useState<SampleLang>("te-IN");
  const [mode, setMode] = useState<SampleMode>("codemix");

  const activeSample = SAMPLES[lang];
  const sampleText = activeSample[mode];
  const sampleWords = sampleText.split(" ");

  return (
    <section
      id="languages"
      aria-labelledby="languages-title"
      className="container-wide section-y"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2
          id="languages-title"
          className="heading max-w-[46rem] text-[clamp(2rem,3.6vw,3.75rem)] leading-[1] tracking-[-0.045em] text-balance"
        >
          Built For Indic + English Creators.
        </h2>

        <Link
          href="/app"
          className="inline-flex h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-[17px] border border-[var(--color-line-strong)] bg-[var(--color-bg-subtle)] px-5 text-[17px] font-medium tracking-[-0.02em] text-[var(--color-fg)] select-none transition-[background-color,color,border-color,transform] duration-150 hover:bg-[var(--color-bg-overlay)] active:translate-y-px"
        >
          Try in Studio
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {/* Left: Interactive Language & Script Preview */}
        <div className="flex flex-col justify-between gap-6 rounded-[28px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:rounded-[34px] sm:p-8">
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
                Script Preview
              </span>
              <span className="rounded-full bg-[var(--color-bg-overlay)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-fg-muted)]">
                Auto-detect + 23 languages
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sample language">
              {(Object.keys(SAMPLES) as SampleLang[]).map((key) => {
                const active = lang === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLang(key)}
                    data-testid={`landing-lang-${key}`}
                    className={`rounded-full px-3.5 py-1.5 text-[14px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                      active
                        ? "bg-[#0b0b0b] text-white dark:bg-white dark:text-[#0b0b0b]"
                        : "border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                    }`}
                  >
                    {SAMPLES[key].label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sample script mode">
              {MODE_LABELS.map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    data-testid={`landing-mode-${item.id}`}
                    className={`rounded-full px-3 py-1 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                      active
                        ? "bg-[#0568fd] text-white"
                        : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grain relative isolate overflow-hidden rounded-[20px] bg-[#0b0b0b] p-6 text-white">
            <img
              src="/asserts/hero-wave.jpg"
              alt=""
              className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35"
            />
            <div className="flex items-center justify-between text-[12px] text-white/70">
              <span>Live Preview · {activeSample.label}</span>
              <span>{MODE_LABELS.find((m) => m.id === mode)?.label}</span>
            </div>
            <p
              data-testid="landing-sample-output"
              className="mt-5 flex flex-wrap gap-x-2 gap-y-1 text-[clamp(1.25rem,2vw,1.65rem)] leading-snug font-bold tracking-[-0.02em]"
            >
              {sampleWords.map((word, idx) => (
                <span
                  key={`${word}_${idx}`}
                  className={idx === 1 ? "text-[#facc15]" : "text-white"}
                >
                  {word}
                </span>
              ))}
            </p>
            <p className="mt-4 text-[13px] text-white/70">
              Add custom names, brands, or regional words anytime before generating captions.
            </p>
          </div>
        </div>

        {/* Right: Clean, Simple Promise Card */}
        <div className="flex flex-col justify-between rounded-[28px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:rounded-[34px] sm:p-8">
          <div>
            <span className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
              Clean &amp; Unrestricted
            </span>
            <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-[var(--color-fg)]">
              Simple, fast, and free for every creator.
            </h3>

            <ul className="mt-6 space-y-3.5 text-[15px]">
              {SIMPLE_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[var(--color-fg-muted)]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0568fd]/12 text-[#0568fd]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                  </span>
                  <span className="leading-snug text-[var(--color-fg)]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-4">
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0568fd] hover:underline"
            >
              Start captioning in your browser now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/languages"
              className="text-[13px] font-medium text-[var(--color-fg-muted)] hover:text-[#0568fd] hover:underline"
            >
              Browse all 23 languages →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
