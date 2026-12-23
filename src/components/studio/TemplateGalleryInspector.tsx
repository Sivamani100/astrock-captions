"use client";

import React, { useMemo, useState } from "react";
import { Check, RotateCcw, Search } from "lucide-react";
import {
  CAPTION_TEMPLATE_CATEGORIES,
  CAPTION_TEMPLATES,
  CAPTION_TEMPLATES_MAP,
  type CaptionFontKey,
  type CaptionTemplateCategory,
} from "@/config/captionTemplates";
import { useCaptionStore } from "@/store/captionStore";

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

const TEXT_COLOR_SWATCHES = [
  "#FFFFFF",
  "#FFF8DC",
  "#E2E8F0",
  "#FDE047",
  "#0B0B0B",
] as const;

const ACCENT_COLOR_SWATCHES = [
  "#FACC15",
  "#22C55E",
  "#38BDF8",
  "#FB7185",
  "#0568FD",
] as const;

const WEIGHT_OPTIONS = [400, 500, 600, 700, 800, 900] as const;

export function TemplateGalleryInspector({
  isDark = true,
}: {
  isDark?: boolean;
}) {
  const style = useCaptionStore((s) => s.style);
  const setStyle = useCaptionStore((s) => s.setStyle);

  const [tab, setTab] = useState<"templates" | "text">("templates");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CaptionTemplateCategory
  >("All");
  const [searchQuery, setSearchQuery] = useState("");

  const activeTemplateId = style.templateId ?? style.preset;
  const activeTemplate = CAPTION_TEMPLATES_MAP.get(activeTemplateId);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAPTION_TEMPLATES.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) {
        return false;
      }
      if (
        q &&
        !`${t.name} ${t.category} ${t.fontKey} ${t.boxMode} ${t.animation}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  const currentWeight =
    style.fontWeight ?? activeTemplate?.fontWeight ?? 700;
  const currentUppercase =
    style.uppercase ?? activeTemplate?.uppercase ?? style.preset === "bold-upper";
  const currentItalic =
    style.italic ?? Boolean(activeTemplate?.italic);
  const currentTextColor =
    style.textColor ?? activeTemplate?.textColor ?? "#FFFFFF";
  const currentHighlightColor =
    style.highlightColor ?? activeTemplate?.highlightColor ?? "#FACC15";

  return (
    <aside
      data-testid="template-gallery-inspector"
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border ${
        isDark
          ? "border-white/10 bg-[#121417] text-zinc-100"
          : "border-black/10 bg-[#f3f2ed] text-[#0b0b0b]"
      }`}
    >
      {/* Top Tabs: Templates | Text Style */}
      <div
        className={`grid shrink-0 grid-cols-2 border-b text-[12.5px] font-medium ${
          isDark ? "border-white/10" : "border-black/10"
        }`}
      >
        <button
          type="button"
          onClick={() => setTab("templates")}
          className={`flex items-center justify-center gap-1.5 border-b-2 py-2.5 transition-colors ${
            tab === "templates"
              ? "border-[#0568fd] text-[#0568fd]"
              : "border-transparent opacity-60 hover:opacity-100"
          }`}
        >
          <span>Templates</span>
          <span
            data-testid="template-count-badge"
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
              tab === "templates"
                ? "bg-[#dfeaff] text-[#0568fd]"
                : isDark
                  ? "bg-white/10 text-zinc-400"
                  : "bg-black/8 text-black/60"
            }`}
          >
            {CAPTION_TEMPLATES.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab("text")}
          className={`border-b-2 py-2.5 transition-colors ${
            tab === "text"
              ? "border-[#0568fd] text-[#0568fd]"
              : "border-transparent opacity-60 hover:opacity-100"
          }`}
        >
          Text Style
        </button>
      </div>

      {tab === "templates" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden p-3">
          {/* Horizontal Scrollable Category Filter Strip */}
          <div
            className={`studio-scroll flex shrink-0 items-center gap-1 overflow-x-auto pb-1 ${
              isDark ? "studio-scroll-dark" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                selectedCategory === "All"
                  ? "bg-[#0568fd] text-white"
                  : isDark
                    ? "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]"
                    : "bg-white text-black/70 ring-1 ring-black/8 hover:text-[#0b0b0b]"
              }`}
            >
              All ({CAPTION_TEMPLATES.length})
            </button>
            {CAPTION_TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#0568fd] text-white"
                    : isDark
                      ? "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]"
                      : "bg-white text-black/70 ring-1 ring-black/8 hover:text-[#0b0b0b]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* 2-Column Scrollable Visual Template Specimen Grid */}
          <div
            data-testid="template-cards-grid"
            className={`studio-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-y-auto overflow-x-hidden pr-0.5 ${
              isDark ? "studio-scroll-dark" : ""
            }`}
          >
            {filteredTemplates.map((tpl) => {
              const active = activeTemplateId === tpl.id;
              const isCaptionCard =
                tpl.boxMode === "caption-pill" || tpl.boxMode === "caption-strip";

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() =>
                    setStyle({
                      templateId: tpl.id,
                      preset: tpl.preset,
                      fontWeight: undefined,
                      italic: undefined,
                      uppercase: Boolean(tpl.uppercase),
                      textColor: tpl.textColor,
                      highlightColor: tpl.highlightColor,
                    })
                  }
                  data-testid={`preset-${tpl.id}`}
                  className="group flex flex-col text-left"
                >
                  <div
                    className={`relative flex h-[76px] w-full items-center justify-center overflow-hidden rounded-xl border bg-[#0b0b0b] px-2 text-center transition-all ${
                      active
                        ? "border-[#0568fd] ring-2 ring-[#0568fd]/40"
                        : "border-black/15 hover:border-[#0568fd]/60"
                    }`}
                  >
                    <div
                      className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 leading-tight"
                      style={
                        isCaptionCard
                          ? {
                              backgroundColor:
                                tpl.boxColor ?? "rgba(15, 23, 42, 0.8)",
                              padding: "4px 7px",
                              borderRadius:
                                tpl.boxMode === "caption-strip" ? "5px" : "8px",
                            }
                          : undefined
                      }
                    >
                      {tpl.layoutVariant === "stacked-overlap" &&
                      tpl.previewWords.length >= 2 ? (
                        <div className="flex flex-col items-center leading-none">
                          <span
                            style={{
                              fontFamily:
                                FONT_CSS_MAP[tpl.activeFontKey ?? "alex-brush"],
                              color: tpl.scriptColor ?? "#FFFFFF",
                            }}
                            className="relative z-10 -mb-2 -rotate-3 text-[16px] font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                          >
                            {tpl.previewWords[0]!.text}
                          </span>
                          <span
                            style={{
                              fontFamily: FONT_CSS_MAP[tpl.fontKey],
                              fontWeight: tpl.fontWeight,
                              color: tpl.textColor,
                            }}
                            className="text-[14px] tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
                          >
                            {tpl.uppercase
                              ? tpl.previewWords[1]!.text.toUpperCase()
                              : tpl.previewWords[1]!.text}
                          </span>
                        </div>
                      ) : (
                        tpl.previewWords.map((w, idx) => {
                          const isWordActive = Boolean(w.active);
                          const wordFont =
                            isWordActive && tpl.activeFontKey
                              ? FONT_CSS_MAP[tpl.activeFontKey]
                              : FONT_CSS_MAP[tpl.fontKey];
                          const wordItalic = isWordActive
                            ? tpl.activeItalic ?? tpl.italic
                            : tpl.italic;
                          const wordWeight = isWordActive
                            ? tpl.activeFontWeight ?? tpl.fontWeight
                            : tpl.fontWeight;
                          const displayTxt = tpl.uppercase
                            ? w.text.toUpperCase()
                            : w.text;

                          let wordColor = tpl.textColor;
                          let pillBg: string | undefined;
                          if (isWordActive) {
                            if (
                              tpl.boxMode === "word-pill" ||
                              tpl.boxMode === "word-strike"
                            ) {
                              pillBg = tpl.highlightColor;
                              wordColor = tpl.activeTextColor ?? "#0B0B0B";
                            } else if (tpl.boxMode === "per-word-glass") {
                              pillBg = tpl.highlightColor;
                              wordColor = tpl.activeTextColor ?? "#FFFFFF";
                            } else {
                              wordColor = tpl.highlightColor;
                            }
                          } else if (tpl.boxMode === "per-word-glass") {
                            pillBg = tpl.boxColor ?? "rgba(255,255,255,0.12)";
                          }

                          return (
                            <span
                              key={idx}
                              style={{
                                fontFamily: wordFont,
                                fontWeight: wordWeight,
                                fontStyle: wordItalic ? "italic" : "normal",
                                color: wordColor,
                                backgroundColor: pillBg,
                                borderRadius:
                                  tpl.boxMode === "word-strike" ? "3px" : "5px",
                                padding: pillBg ? "1px 4px" : undefined,
                                borderBottom:
                                  isWordActive && tpl.boxMode === "word-underline"
                                    ? `2px solid ${tpl.highlightColor}`
                                    : undefined,
                                textShadow:
                                  isWordActive && tpl.glowColor
                                    ? `0 0 8px ${tpl.glowColor}`
                                    : undefined,
                                transform:
                                  isWordActive &&
                                  (tpl.animation === "pop" ||
                                    tpl.animation === "bounce")
                                    ? "scale(1.08)"
                                    : undefined,
                              }}
                              className="inline-block text-[11.5px] leading-tight"
                            >
                              {displayTxt}
                            </span>
                          );
                        })
                      )}
                    </div>

                    {active && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0568fd] text-white shadow">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-1 px-0.5">
                    <span
                      className={`truncate text-[10.5px] font-medium ${
                        active ? "text-[#0568fd]" : ""
                      }`}
                    >
                      {tpl.name}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] opacity-45">
                      {tpl.fontWeight}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Search Input */}
          <label className="relative shrink-0">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${CAPTION_TEMPLATES.length} styles (neon, serif, pill)...`}
              className={`w-full rounded-xl border py-2 pl-8 pr-3 text-[11.5px] outline-none ${
                isDark
                  ? "border-white/10 bg-[#0b0d0f] text-white placeholder:text-zinc-500 focus:border-[#0568fd]"
                  : "border-black/10 bg-white text-zinc-900 placeholder:text-zinc-400 focus:border-[#0568fd]"
              }`}
            />
          </label>
        </div>
      ) : (
        <div
          className={`studio-scroll flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto overflow-x-hidden p-3.5 text-[12px] ${
            isDark ? "studio-scroll-dark" : ""
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-wider opacity-60">
              {activeTemplate ? activeTemplate.name : style.preset}
            </span>
            <button
              type="button"
              onClick={() =>
                setStyle({
                  fontWeight: undefined,
                  italic: undefined,
                  uppercase: activeTemplate?.uppercase ?? false,
                  textColor: activeTemplate?.textColor ?? "#FFFFFF",
                  highlightColor: activeTemplate?.highlightColor ?? "#FACC15",
                  verticalPositionPercent: 80,
                  fontSizePercent: 6,
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0568fd] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div>
            <div className="flex justify-between">
              <span className="font-medium opacity-80">Vertical position</span>
              <span className="font-mono font-semibold text-[#0568fd]">
                {style.verticalPositionPercent}%
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={92}
              step={1}
              value={style.verticalPositionPercent}
              onChange={(e) =>
                setStyle({ verticalPositionPercent: Number(e.target.value) })
              }
              data-testid="vertical-position-slider"
              className="mt-1.5 w-full accent-[#0568fd]"
            />
          </div>

          <div>
            <div className="flex justify-between">
              <span className="font-medium opacity-80">Font scale</span>
              <span className="font-mono font-semibold text-[#0568fd]">
                {style.fontSizePercent.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={9.5}
              step={0.5}
              value={style.fontSizePercent}
              onChange={(e) =>
                setStyle({ fontSizePercent: Number(e.target.value) })
              }
              data-testid="font-size-slider"
              className="mt-1.5 w-full accent-[#0568fd]"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between">
              <span className="font-medium opacity-80">Font weight</span>
              <span className="font-mono text-[11px] text-[#0568fd]">
                {currentWeight}
              </span>
            </div>
            <div
              className={`grid grid-cols-6 gap-1 rounded-xl border p-1 font-mono text-[10.5px] ${
                isDark ? "border-white/10 bg-black/25" : "border-black/10 bg-white"
              }`}
            >
              {WEIGHT_OPTIONS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setStyle({ fontWeight: w })}
                  className={`rounded-lg py-1 font-medium transition-colors ${
                    currentWeight === w
                      ? "bg-[#0568fd] text-white"
                      : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div
              className={`flex items-center justify-between rounded-xl border px-2.5 py-2 ${
                isDark ? "border-white/10" : "border-black/10 bg-white"
              }`}
            >
              <span className="text-[11.5px] font-medium">Uppercase</span>
              <button
                type="button"
                role="switch"
                aria-checked={currentUppercase}
                onClick={() => setStyle({ uppercase: !currentUppercase })}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                  currentUppercase ? "bg-[#0568fd]" : "bg-zinc-400"
                }`}
                aria-label="Toggle all uppercase captions"
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    currentUppercase ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div
              className={`flex items-center justify-between rounded-xl border px-2.5 py-2 ${
                isDark ? "border-white/10" : "border-black/10 bg-white"
              }`}
            >
              <span className="text-[11.5px] font-medium italic">Italic</span>
              <button
                type="button"
                role="switch"
                aria-checked={currentItalic}
                onClick={() => setStyle({ italic: !currentItalic })}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                  currentItalic ? "bg-[#0568fd]" : "bg-zinc-400"
                }`}
                aria-label="Toggle italic captions"
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    currentItalic ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-medium opacity-80">Base text color</p>
            <div className="flex items-center gap-2">
              {TEXT_COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setStyle({ textColor: hex })}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    currentTextColor.toUpperCase() === hex
                      ? "scale-110 border-[#0568fd]"
                      : "border-black/20"
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Set base text color ${hex}`}
                />
              ))}
              <label
                title="Custom base text color"
                className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/20 bg-conic from-red-500 via-yellow-400 via-emerald-400 via-sky-500 to-violet-500"
              >
                <input
                  type="color"
                  value={currentTextColor}
                  onChange={(e) => setStyle({ textColor: e.target.value })}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  aria-label="Custom base text color"
                />
              </label>
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-medium opacity-80">Active word color</p>
            <div className="flex items-center gap-2">
              {ACCENT_COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setStyle({ highlightColor: hex })}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    currentHighlightColor.toUpperCase() === hex
                      ? "scale-110 border-[#0568fd]"
                      : "border-black/20"
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Set active highlight color ${hex}`}
                />
              ))}
              <label
                title="Custom active highlight color"
                className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/20 bg-conic from-red-500 via-yellow-400 via-emerald-400 via-sky-500 to-violet-500"
              >
                <input
                  type="color"
                  value={currentHighlightColor}
                  onChange={(e) => setStyle({ highlightColor: e.target.value })}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  aria-label="Custom active highlight color"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
