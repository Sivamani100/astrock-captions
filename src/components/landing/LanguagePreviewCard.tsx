"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SAMPLES = {
  "te-IN": {
    label: "Telugu",
    code: "te-IN",
    translit: "Ee video lo Telugu mariyu English captions sync lo unnai.",
    codemix: "ఈ video లో Telugu మరియు English captions sync లో ఉన్నాయి.",
    transcribe: "ఈ వీడియోలో తెలుగు మరియు ఇంగ్లీష్ క్యాప్షన్స్ సింక్‌లో ఉన్నాయి.",
  },
  "hi-IN": {
    label: "Hindi",
    code: "hi-IN",
    translit: "Is video mein har shabd bilkul sahi samay par aata hai.",
    codemix: "इस video में हर word बिल्कुल perfect timing पर आता है।",
    transcribe: "इस वीडियो में हर शब्द बिल्कुल सही समय पर आता है।",
  },
  "ta-IN": {
    label: "Tamil",
    code: "ta-IN",
    translit: "Indha video la Tamil captions sariyaana nerathula varum.",
    codemix: "இந்த video வில் Tamil மற்றும் English captions sync ஆகும்.",
    transcribe: "இந்த வீடியோவில் தமிழ் வசனங்கள் சரியான நேரத்தில் வரும்.",
  },
  "en-IN": {
    label: "English",
    code: "en-IN",
    translit: "Every spoken word highlights cleanly within milliseconds.",
    codemix: "Every spoken word highlights cleanly within milliseconds.",
    transcribe: "Every spoken word highlights cleanly within milliseconds.",
  },
} as const;

type SampleLang = keyof typeof SAMPLES;
type SampleMode = "translit" | "codemix" | "transcribe";

const MODE_LABELS: ReadonlyArray<{ id: SampleMode; label: string }> = [
  { id: "translit", label: "Roman (translit)" },
  { id: "codemix", label: "Mixed (codemix)" },
  { id: "transcribe", label: "Native (transcribe)" },
];

const SPECS = [
  { label: "Video Containers", value: "MP4 · MOV · WebM" },
  { label: "Max Upload Size", value: "500 MB (local only)" },
  { label: "Max Video Length", value: "10 minutes (600 s)" },
  { label: "Audio Extraction", value: "16 kHz · Mono · 16-bit PCM WAV" },
  { label: "Chunk Window", value: "20–28 s at quietest RMS pause (<30 s)" },
  { label: "Speech Model", value: "Sarvam saaras:v4 (word timestamps)" },
  { label: "Keyterms Limit", value: "Up to 50 terms · 64 chars each" },
  { label: "Caption Grouping", value: "1–8 words · 24 chars · 0.5 s pause · 3 s" },
  { label: "Subtitle Export", value: "UTF-8 SubRip (.srt)" },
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
          href="/studio"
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
                Interactive Output Preview
              </span>
              <span className="rounded-full bg-[var(--color-bg-overlay)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-fg-muted)]">
                Auto-detect + 4 presets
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
                    {SAMPLES[key].label} ({key})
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
              <span>Canvas Preview · {activeSample.label}</span>
              <span className="font-mono">{mode}</span>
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
              Keyterms supported: bias names, brands, and technical phrases up to 50 terms.
            </p>
          </div>
        </div>

        {/* Right: Technical Engine Specification Table */}
        <div className="flex flex-col justify-between rounded-[28px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:rounded-[34px] sm:p-8">
          <div>
            <span className="text-[13px] font-medium uppercase tracking-[0.06em] text-[var(--color-fg-subtle)]">
              Engine Limits &amp; Specs
            </span>
            <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-[var(--color-fg)]">
              Built for accuracy from first frame to last minute.
            </h3>

            <dl className="mt-5 divide-y divide-[var(--color-line)] text-[14px]">
              {SPECS.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <dt className="text-[var(--color-fg-muted)]">{row.label}</dt>
                  <dd className="font-medium tracking-[-0.01em] text-[var(--color-fg)]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
