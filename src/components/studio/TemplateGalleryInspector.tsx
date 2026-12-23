"use client";

import React, { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { useCaptionStore } from "@/store/captionStore";
import type { CaptionStylePreset } from "@/types/caption";

type TemplateCardMeta = {
  preset: CaptionStylePreset;
  name: string;
  tag: string;
  previewWords: ReadonlyArray<{ text: string; active?: boolean; pill?: boolean; upper?: boolean }>;
  darkBackdrop?: boolean;
};

export const STUDIO_TEMPLATE_CARDS: readonly TemplateCardMeta[] = [
  {
    preset: "clean",
    name: "Clean",
    tag: "Outline",
    previewWords: [{ text: "i'm" }, { text: "back" }, { text: "with" }],
  },
  {
    preset: "highlight",
    name: "Lyrical Highlight",
    tag: "Default",
    previewWords: [
      { text: "zaroorat" },
      { text: "hi" },
      { text: "nahi", active: true },
      { text: "hai" },
    ],
  },
  {
    preset: "pop",
    name: "120ms Pop",
    tag: "Kinetic",
    previewWords: [
      { text: "tum" },
      { text: "ek" },
      { text: "video", active: true },
      { text: "banao" },
    ],
  },
  {
    preset: "bold-upper",
    name: "Bold Caps",
    tag: "Reels",
    previewWords: [
      { text: "THE", upper: true },
      { text: "REAL", active: true, upper: true },
      { text: "LESSONS", upper: true },
    ],
  },
  {
    preset: "karaoke-pill",
    name: "Karaoke Pill",
    tag: "Pop Box",
    previewWords: [
      { text: "Ee" },
      { text: "video", pill: true },
      { text: "lo" },
      { text: "sync" },
    ],
  },
  {
    preset: "pill-box",
    name: "Dark Backdrop",
    tag: "High Contrast",
    previewWords: [{ text: "clarity" }, { text: "on", active: true }, { text: "bright" }],
    darkBackdrop: true,
  },
  {
    preset: "sky-accent",
    name: "Sky Accent",
    tag: "Modern",
    previewWords: [{ text: "algorithm" }, { text: "views", active: true }],
  },
  {
    preset: "soft-shadow",
    name: "Minimal Shadow",
    tag: "Subtle",
    previewWords: [{ text: "clean" }, { text: "storytelling" }],
  },
];

const TEXT_COLOR_SWATCHES = ["#FFFFFF", "#F8FAFC", "#FDE047", "#A5F3FC", "#FCA5A5"] as const;
const ACCENT_COLOR_SWATCHES = ["#FACC15", "#22C55E", "#38BDF8", "#FB7185", "#0568FD"] as const;

export function TemplateGalleryInspector({ isDark = true }: { isDark?: boolean }) {
  const style = useCaptionStore((s) => s.style);
  const setStyle = useCaptionStore((s) => s.setStyle);

  const [tab, setTab] = useState<"templates" | "text">("templates");
  const [filterSelectedOnly, setFilterSelectedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTemplates = useMemo(() => {
    return STUDIO_TEMPLATE_CARDS.filter((t) => {
      if (filterSelectedOnly && t.preset !== style.preset) return false;
      if (
        searchQuery.trim() &&
        !`${t.name} ${t.tag}`.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [filterSelectedOnly, searchQuery, style.preset]);

  return (
    <aside
      data-testid="template-gallery-inspector"
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border ${
        isDark
          ? "border-white/10 bg-[#121417] text-zinc-100"
          : "border-black/10 bg-[#f3f2ed] text-[#0b0b0b]"
      }`}
    >
      {/* Top Tabs: Templates | Text */}
      <div
        className={`grid grid-cols-2 border-b text-[13px] font-medium ${
          isDark ? "border-white/10" : "border-black/10"
        }`}
      >
        <button
          type="button"
          onClick={() => setTab("templates")}
          className={`border-b-2 py-3 transition-colors ${
            tab === "templates"
              ? "border-[#0568fd] text-[#0568fd]"
              : "border-transparent opacity-60 hover:opacity-100"
          }`}
        >
          Templates
        </button>
        <button
          type="button"
          onClick={() => setTab("text")}
          className={`border-b-2 py-3 transition-colors ${
            tab === "text"
              ? "border-[#0568fd] text-[#0568fd]"
              : "border-transparent opacity-60 hover:opacity-100"
          }`}
        >
          Text Style
        </button>
      </div>

      {tab === "templates" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3.5">
          {/* Filter Bar */}
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1 rounded-lg bg-white/[0.05] p-0.5">
              <button
                type="button"
                onClick={() => setFilterSelectedOnly(false)}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  !filterSelectedOnly
                    ? isDark
                      ? "bg-white/15 text-white"
                      : "bg-zinc-900 text-white"
                    : "opacity-65"
                }`}
              >
                All ({STUDIO_TEMPLATE_CARDS.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterSelectedOnly(true)}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  filterSelectedOnly
                    ? isDark
                      ? "bg-white/15 text-white"
                      : "bg-zinc-900 text-white"
                    : "opacity-65"
                }`}
              >
                Active
              </button>
            </div>
            <span className="font-mono text-[10px] opacity-55">
              {style.preset}
            </span>
          </div>

          {/* Template Cards Grid (fills inspector height naturally) */}
          <div className={`studio-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto overflow-x-hidden pr-0.5 ${isDark ? "studio-scroll-dark" : ""}`}>
            {filteredTemplates.map((tpl) => {
              const active = style.preset === tpl.preset;
              return (
                <button
                  key={tpl.preset}
                  type="button"
                  onClick={() =>
                    setStyle({
                      preset: tpl.preset,
                      uppercase: tpl.preset === "bold-upper" ? true : false,
                    })
                  }
                  data-testid={`preset-${tpl.preset}`}
                  className="flex flex-col text-left"
                >
                  <div
                    className={`relative flex h-24 w-full items-center justify-center rounded-xl border bg-[#0b0b0b] px-2 text-center transition-all ${
                      active
                        ? "border-[#0568fd] ring-2 ring-[#0568fd]/40"
                        : "border-black/15 hover:border-[#0568fd]/60"
                    }`}
                  >
                    <div
                      className={`flex flex-wrap items-center justify-center gap-1 leading-tight ${
                        tpl.darkBackdrop
                          ? "rounded-lg bg-zinc-900/95 px-2 py-1 ring-1 ring-white/10"
                          : ""
                      }`}
                    >
                      {tpl.previewWords.map((w, idx) => (
                        <span
                          key={idx}
                          className={`text-[12px] font-bold tracking-tight ${
                            w.pill
                              ? "rounded bg-[#0568fd] px-1.5 py-0.5 text-white"
                              : w.active
                                ? tpl.preset === "sky-accent"
                                  ? "scale-110 text-sky-400"
                                  : tpl.preset === "pop"
                                    ? "scale-110 text-[#facc15]"
                                    : "text-[#facc15]"
                                : "text-white"
                          }`}
                        >
                          {w.text}
                        </span>
                      ))}
                    </div>

                    {active && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0568fd] text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 px-0.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-[#0568fd]" : "bg-black/30"
                      }`}
                    />
                    <span className="truncate text-[11px] font-medium">
                      {tpl.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search Templates Box */}
          <label className="relative mt-auto block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className={`w-full rounded-xl border py-2 pl-8 pr-3 text-[12px] outline-none ${
                isDark
                  ? "border-white/10 bg-[#0b0d0f] text-white placeholder:text-zinc-500 focus:border-[#0568fd]"
                  : "border-black/10 bg-white text-zinc-900 placeholder:text-zinc-400 focus:border-[#0568fd]"
              }`}
            />
          </label>
        </div>
      ) : (
        <div className={`studio-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden p-4 text-[12px] ${isDark ? "studio-scroll-dark" : ""}`}>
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

          <div className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${isDark ? "border-white/10" : "border-black/10 bg-white"}`}>
            <span className="font-medium">All Uppercase</span>
            <button
              type="button"
              role="switch"
              aria-checked={style.uppercase ?? style.preset === "bold-upper"}
              onClick={() =>
                setStyle({
                  uppercase: !(style.uppercase ?? style.preset === "bold-upper"),
                })
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                (style.uppercase ?? style.preset === "bold-upper")
                  ? "bg-[#0568fd]"
                  : "bg-zinc-400"
              }`}
              aria-label="Toggle all uppercase captions"
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  (style.uppercase ?? style.preset === "bold-upper")
                    ? "translate-x-4"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div>
            <p className="mb-1.5 font-medium opacity-80">Base text color</p>
            <div className="flex gap-2">
              {TEXT_COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setStyle({ textColor: hex })}
                  className={`h-7 w-7 rounded-full border-2 ${
                    (style.textColor ?? "#FFFFFF") === hex
                      ? "border-[#0568fd] scale-110"
                      : "border-black/20"
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Set base text color ${hex}`}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-medium opacity-80">Active word color</p>
            <div className="flex gap-2">
              {ACCENT_COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setStyle({ highlightColor: hex })}
                  className={`h-7 w-7 rounded-full border-2 ${
                    (style.highlightColor ?? "#FACC15") === hex
                      ? "border-[#0568fd] scale-110"
                      : "border-black/20"
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Set active highlight color ${hex}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
