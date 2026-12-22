"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SAMPLES = [
  {
    label: "Telugu + English (Roman)",
    words: ["Ee", "video", "lo", "captions", "sync", "lo", "unnai"],
  },
  {
    label: "Hindi + English (Mixed)",
    words: ["इस", "video", "में", "perfect", "timing", "आती", "है"],
  },
  {
    label: "Tamil + English (Roman)",
    words: ["Indha", "video", "la", "Tamil", "sync", "super", "irukku"],
  },
  {
    label: "Indian English",
    words: ["Every", "spoken", "word", "stays", "cleanly", "in", "sync"],
  },
] as const;

export function StyleGalleryClient() {
  const [preset, setPreset] = useState<"clean" | "highlight" | "pop">("pop");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeWord, setActiveWord] = useState(2);
  const [posPercent, setPosPercent] = useState(78);
  const [fontScale, setFontScale] = useState(22);

  const sample = SAMPLES[sampleIdx] ?? SAMPLES[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div className="relative flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[28px] border border-[var(--color-line)] bg-[#0b0b0b] p-6 text-white">
        <img
          src="/asserts/hero-wave.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        />
        <div
          className="relative z-10 flex w-full justify-center px-4 text-center"
          style={{
            marginTop: "auto",
            marginBottom: `${Math.max(4, Math.min(48, 100 - posPercent))}%`,
          }}
        >
          <p
            className="studio-shell flex flex-wrap justify-center gap-x-2.5 gap-y-1 font-bold leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
            style={{ fontSize: `${fontScale}px` }}
          >
            {sample.words.map((w, idx) => {
              const isSpoken = idx === activeWord;
              const isHighlight = (preset === "highlight" || preset === "pop") && isSpoken;
              const isPop = preset === "pop" && isSpoken;
              return (
                <button
                  key={`${w}-${idx}`}
                  type="button"
                  onClick={() => setActiveWord(idx)}
                  className={`inline-block transition-transform duration-150 ${
                    isHighlight ? "text-[#facc15]" : "text-white"
                  }`}
                  style={{
                    transform: isPop ? "scale(1.15)" : "scale(1)",
                    WebkitTextStroke: "1px rgba(0,0,0,0.55)",
                  }}
                >
                  {w}
                </button>
              );
            })}
          </p>
        </div>
      </div>

      <div className="space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)]">
            Preset
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["clean", "highlight", "pop"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={`rounded-[12px] py-2 text-[14px] font-medium capitalize ${
                  preset === p
                    ? "bg-[#0568fd] text-white"
                    : "border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-fg)]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Language Sample</span>
          <select
            value={sampleIdx}
            onChange={(e) => {
              setSampleIdx(Number(e.target.value));
              setActiveWord(1);
            }}
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-2 text-[14px]"
          >
            {SAMPLES.map((s, idx) => (
              <option key={s.label} value={idx}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">
            Vertical Position ({posPercent}%)
          </span>
          <input
            type="range"
            min={55}
            max={92}
            value={posPercent}
            onChange={(e) => setPosPercent(Number(e.target.value))}
          />
        </label>

        <label className="flex flex-col gap-1 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">
            Preview Text Size ({fontScale}px)
          </span>
          <input
            type="range"
            min={16}
            max={34}
            value={fontScale}
            onChange={(e) => setFontScale(Number(e.target.value))}
          />
        </label>

        <p className="text-[12px] text-[var(--color-fg-subtle)]">
          Tip: Click any word inside the frame preview to simulate frame-by-frame
          spoken highlight.
        </p>

        <Link
          href="/studio"
          className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0568fd] px-4 text-[14px] font-medium text-white hover:opacity-90"
        >
          Apply in Live Studio
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
