"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CAPTION_TEMPLATE_CATEGORIES,
  CAPTION_TEMPLATES,
  CAPTION_TEMPLATES_MAP,
  type CaptionFontKey,
  type CaptionTemplateCategory,
} from "@/config/captionTemplates";

const FONT_CSS_MAP: Record<CaptionFontKey, string> = {
  noto: "var(--font-noto-sans), sans-serif",
  montserrat: "var(--font-montserrat), var(--font-noto-sans), sans-serif",
  outfit: "var(--font-outfit), var(--font-noto-sans), sans-serif",
  anton: "var(--font-anton), var(--font-noto-sans), sans-serif",
  bricolage: "var(--font-bricolage), var(--font-noto-sans), sans-serif",
  bebas: "var(--font-bebas), var(--font-noto-sans), sans-serif",
  oswald: "var(--font-oswald), var(--font-noto-sans), sans-serif",
  syne: "var(--font-syne), var(--font-noto-sans), sans-serif",
  space: "var(--font-space-grotesk), var(--font-noto-sans), sans-serif",
  jetbrains: "var(--font-jetbrains-mono), monospace",
  "instrument-serif": "var(--font-instrument-serif), Georgia, serif",
  caveat: "var(--font-caveat), cursive",
  "alex-brush": "var(--font-alex-brush), cursive",
  allura: "var(--font-allura), cursive",
  "great-vibes": "var(--font-great-vibes), cursive",
  "dancing-script": "var(--font-dancing-script), cursive",
};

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
  const [templateId, setTemplateId] = useState("signature-trending-gold");
  const [category, setCategory] = useState<"All" | CaptionTemplateCategory>("All");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeWord, setActiveWord] = useState(3);
  const [posPercent, setPosPercent] = useState(78);
  const [fontScale, setFontScale] = useState(24);

  const sample = SAMPLES[sampleIdx] ?? SAMPLES[0];
  const tpl = CAPTION_TEMPLATES_MAP.get(templateId) ?? CAPTION_TEMPLATES[0]!;

  const visibleTemplates = useMemo(
    () =>
      CAPTION_TEMPLATES.filter(
        (t) => category === "All" || t.category === category
      ),
    [category]
  );

  const isCaptionBox =
    tpl.boxMode === "caption-pill" || tpl.boxMode === "caption-strip";

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* Interactive Cinema Preview */}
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
            <div
              className="studio-shell flex flex-wrap justify-center gap-x-2.5 gap-y-1.5 leading-snug"
              style={{
                fontSize: `${fontScale}px`,
                backgroundColor: isCaptionBox
                  ? tpl.boxColor ?? "rgba(10,12,16,0.8)"
                  : undefined,
                padding: isCaptionBox ? "8px 16px" : undefined,
                borderRadius: isCaptionBox
                  ? tpl.boxMode === "caption-strip"
                    ? "8px"
                    : "14px"
                  : undefined,
              }}
            >
              {sample.words.map((w, idx) => {
                const isSpoken = idx === activeWord;
                const wordFont =
                  isSpoken && tpl.activeFontKey
                    ? FONT_CSS_MAP[tpl.activeFontKey]
                    : FONT_CSS_MAP[tpl.fontKey];
                const wordItalic = isSpoken
                  ? tpl.activeItalic ?? tpl.italic
                  : tpl.italic;
                const wordWeight = isSpoken
                  ? tpl.activeFontWeight ?? tpl.fontWeight
                  : tpl.fontWeight;
                const displayTxt = tpl.uppercase ? w.toUpperCase() : w;

                let color = tpl.textColor;
                let bg: string | undefined;
                if (isSpoken) {
                  if (tpl.boxMode === "word-pill" || tpl.boxMode === "word-strike") {
                    bg = tpl.highlightColor;
                    color = tpl.activeTextColor ?? "#0B0B0B";
                  } else if (tpl.boxMode === "per-word-glass") {
                    bg = tpl.highlightColor;
                    color = tpl.activeTextColor ?? "#FFFFFF";
                  } else {
                    color = tpl.highlightColor;
                  }
                } else if (tpl.boxMode === "per-word-glass") {
                  bg = tpl.boxColor ?? "rgba(12,14,20,0.72)";
                }

                return (
                  <button
                    key={`${w}-${idx}`}
                    type="button"
                    onClick={() => setActiveWord(idx)}
                    className="inline-block transition-transform duration-150"
                    style={{
                      fontFamily: wordFont,
                      fontWeight: wordWeight,
                      fontStyle: wordItalic ? "italic" : "normal",
                      color,
                      backgroundColor: bg,
                      padding: bg ? "2px 8px" : undefined,
                      borderRadius: tpl.boxMode === "word-strike" ? "4px" : "8px",
                      borderBottom:
                        isSpoken && tpl.boxMode === "word-underline"
                          ? `3px solid ${tpl.highlightColor}`
                          : undefined,
                      textShadow:
                        isSpoken && tpl.glowColor
                          ? `0 0 14px ${tpl.glowColor}`
                          : "0 2px 8px rgba(0,0,0,0.85)",
                      transform:
                        isSpoken &&
                        (tpl.animation === "pop" || tpl.animation === "bounce")
                          ? "scale(1.14)"
                          : "scale(1)",
                    }}
                  >
                    {displayTxt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Inspector Quick Controls */}
        <div className="space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)]">
              Active Template ({CAPTION_TEMPLATES.length} Built-In Styles)
            </p>
            <p className="heading mt-1 text-[22px] text-[var(--color-fg)]">
              {tpl.name}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--color-accent)]">
              {tpl.category} · Weight {tpl.fontWeight} · {tpl.animation} · {tpl.boxMode}
            </p>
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
            Click any template below or tap a word in the frame to test spoken highlights live.
          </p>

          <Link
            href="/app"
            className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0568fd] px-4 text-[14px] font-medium text-white hover:opacity-90"
          >
            Apply in Live App
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Category Filter + Full 68 Modern Templates Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("All")}
            className={`rounded-xl px-3.5 py-2 text-[13px] font-medium ${
              category === "All"
                ? "bg-[#0568fd] text-white"
                : "border border-[var(--color-line-strong)] bg-[var(--color-card)] text-[var(--color-fg)]"
            }`}
          >
            All ({CAPTION_TEMPLATES.length})
          </button>
          {CAPTION_TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3.5 py-2 text-[13px] font-medium ${
                category === cat
                  ? "bg-[#0568fd] text-white"
                  : "border border-[var(--color-line-strong)] bg-[var(--color-card)] text-[var(--color-fg)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {visibleTemplates.map((item) => {
            const selected = item.id === templateId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplateId(item.id)}
                className={`flex flex-col rounded-2xl border p-2.5 text-left transition-all ${
                  selected
                    ? "border-[#0568fd] bg-[#dfeaff]/50 ring-2 ring-[#0568fd]/30"
                    : "border-[var(--color-line)] bg-[var(--color-card)] hover:border-[var(--color-line-strong)]"
                }`}
              >
                <div className="flex h-20 w-full items-center justify-center rounded-xl bg-[#0b0b0b] px-2 text-center">
                  {item.layoutVariant === "stacked-overlap" &&
                  item.previewWords.length >= 2 ? (
                    <div className="flex flex-col items-center leading-none">
                      <span
                        style={{
                          fontFamily: FONT_CSS_MAP[item.activeFontKey ?? "alex-brush"],
                          color: item.scriptColor ?? "#FFFFFF",
                        }}
                        className="relative z-10 -mb-2 -rotate-3 text-[18px] font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                      >
                        {item.previewWords[0]!.text}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_CSS_MAP[item.fontKey],
                          fontWeight: item.fontWeight,
                          color: item.textColor,
                        }}
                        className="text-[15px] tracking-tight"
                      >
                        {item.uppercase
                          ? item.previewWords[1]!.text.toUpperCase()
                          : item.previewWords[1]!.text}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-center gap-1">
                      {item.previewWords.map((pw, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontFamily:
                              pw.active && item.activeFontKey
                                ? FONT_CSS_MAP[item.activeFontKey]
                                : FONT_CSS_MAP[item.fontKey],
                            fontWeight: pw.active
                              ? item.activeFontWeight ?? item.fontWeight
                              : item.fontWeight,
                            fontStyle: (
                              pw.active ? item.activeItalic ?? item.italic : item.italic
                            )
                              ? "italic"
                              : "normal",
                            color: pw.active
                              ? item.boxMode === "word-pill" || item.boxMode === "word-strike"
                                ? item.activeTextColor ?? "#0B0B0B"
                                : item.highlightColor
                              : item.textColor,
                            backgroundColor:
                              pw.active &&
                              (item.boxMode === "word-pill" ||
                                item.boxMode === "word-strike" ||
                                item.boxMode === "per-word-glass")
                                ? item.highlightColor
                                : undefined,
                            padding:
                              pw.active &&
                              (item.boxMode === "word-pill" ||
                                item.boxMode === "word-strike" ||
                                item.boxMode === "per-word-glass")
                                ? "1px 5px"
                                : undefined,
                            borderRadius: "4px",
                          }}
                          className="text-[12.5px]"
                        >
                          {item.uppercase ? pw.text.toUpperCase() : pw.text}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between px-1">
                  <span className="truncate text-[12.5px] font-semibold text-[var(--color-fg)]">
                    {item.name}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--color-fg-muted)]">
                    {item.category}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
