"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  Heart,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import {
  CAPTION_TEMPLATE_CATEGORIES,
  CAPTION_TEMPLATES,
  CAPTION_TEMPLATES_MAP,
  type CaptionTemplate,
  type CaptionTemplateCategory,
} from "@/config/captionTemplates";
import { FONT_CSS_VAR_MAP, STUDIO_FONT_CATALOG } from "@/lib/studio/fonts";
import { useCaptionStore } from "@/store/captionStore";
import type { CaptionStyleConfig } from "@/types/caption";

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
  "#34F59A",
  "#38BDF8",
  "#EF4444",
] as const;

const WEIGHT_OPTIONS = [400, 500, 600, 700, 800, 900] as const;

const ANIMATION_OVERRIDE_OPTIONS = [
  "Auto",
  "None",
  "Pop",
  "Bounce",
  "Slide Up",
  "Slide Down",
  "Slide Left",
  "Slide Right",
  "Blur In",
  "Fade",
  "Scale-Fade",
  "Rotation-Snap",
  "By Letter",
  "Punch-Build",
  "Pulse",
] as const;

type SavedCustomPreset = {
  id: string;
  name: string;
  style: CaptionStyleConfig;
};

const FAVORITES_STORAGE_KEY = "kapncut_template_favs_v1";
const CUSTOM_PRESETS_STORAGE_KEY = "kapncut_custom_look_presets_v1";

function renderTemplateThumbnail(tpl: CaptionTemplate) {
  const words = tpl.previewWords;

  if (tpl.layoutVariant === "stacked-overlap" && words.length >= 2) {
    if (tpl.stackMode === "script-bottom-center") {
      return (
        <div className="relative flex flex-col items-center justify-center leading-none">
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
              fontWeight: tpl.fontWeight,
              color: tpl.textColor,
              textShadow: tpl.glowColor ? `0 0 12px ${tpl.glowColor}` : undefined,
            }}
            className="text-[16px] tracking-tight"
          >
            {words[1]!.text}
          </span>
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.activeFontKey ?? "satisfy"],
              color: tpl.scriptColor ?? "#FFFFFF",
            }}
            className="-mt-1.5 -rotate-3 text-[13px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
          >
            {words[0]!.text}
          </span>
        </div>
      );
    }

    if (tpl.stackMode === "script-top-left") {
      return (
        <div className="relative flex flex-col items-start justify-center leading-none">
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.activeFontKey ?? "alex-brush"],
              color: tpl.scriptColor ?? "#FFFFFF",
            }}
            className="relative z-10 -mb-2 -ml-1 -rotate-6 text-[16px] drop-shadow-[0_2px_5px_rgba(0,0,0,0.95)]"
          >
            {words[0]!.text}
          </span>
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
              fontWeight: tpl.fontWeight,
              color: tpl.textColor,
            }}
            className="text-[11.5px] font-black tracking-tight uppercase"
          >
            {words[1]!.text}
          </span>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center leading-none">
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.activeFontKey ?? "alex-brush"],
            color: tpl.scriptColor ?? "#FFFFFF",
          }}
          className="relative z-10 -mb-2 -rotate-3 text-[16px] font-normal drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]"
        >
          {words[0]!.text}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
            fontWeight: tpl.fontWeight,
            color: tpl.textColor,
            textShadow: tpl.glowColor ? `0 0 10px ${tpl.glowColor}` : "0 1px 3px rgba(0,0,0,0.8)",
          }}
          className="text-[12.5px] tracking-tight"
        >
          {tpl.uppercase ? words[1]!.text.toUpperCase() : words[1]!.text}
        </span>
      </div>
    );
  }

  if (tpl.layoutVariant === "scale-emphasis" && words.length >= 2) {
    const heroIdx = words.findIndex((w) => w.active);
    const activeI = heroIdx >= 0 ? heroIdx : Math.floor(words.length / 2);
    const topTxt = words.slice(0, activeI).map((w) => w.text).join(" ");
    const heroTxt = words[activeI]!.text;
    const botTxt = words.slice(activeI + 1).map((w) => w.text).join(" ");

    return (
      <div className="flex flex-col items-center justify-center leading-[0.88]">
        {topTxt && (
          <span
            style={{ fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey], color: tpl.textColor }}
            className="text-[8.5px] font-bold opacity-90"
          >
            {topTxt}
          </span>
        )}
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
            color: tpl.highlightColor,
            textShadow: tpl.glowColor ? `0 0 12px ${tpl.glowColor}` : "0 2px 6px rgba(0,0,0,0.8)",
          }}
          className="text-[16px] font-black tracking-tight"
        >
          {tpl.uppercase || tpl.id === "viral-minimalist" ? heroTxt.toUpperCase() : heroTxt}
        </span>
        {botTxt && (
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.thirdFontKey ?? tpl.fontKey],
              color: tpl.kickerColor ?? tpl.textColor,
            }}
            className={`text-[8.5px] font-semibold opacity-90 ${
              tpl.id === "ekdam" || tpl.id === "viral-minimalist" ? "italic" : ""
            }`}
          >
            {botTxt}
          </span>
        )}
      </div>
    );
  }

  if (tpl.layoutVariant === "trio-lockup" && words.length >= 3) {
    return (
      <div className="flex flex-col items-center justify-center leading-[0.9]">
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.id === "ink-flow" ? tpl.fontKey : (tpl.activeFontKey ?? "allura")],
            color: tpl.scriptColor ?? "#FFFFFF",
          }}
          className={`-mb-0.5 ${tpl.id === "ink-flow" ? "text-[9px] font-semibold" : "text-[12px] italic"}`}
        >
          {words[0]!.text}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.id === "ink-flow" ? (tpl.activeFontKey ?? "great-vibes") : tpl.fontKey],
            fontWeight: tpl.id === "ink-flow" ? 400 : tpl.fontWeight,
            fontStyle: tpl.italic ? "italic" : "normal",
            color: tpl.textColor,
          }}
          className={tpl.id === "ink-flow" ? "text-[17px]" : "text-[12.5px] tracking-tight"}
        >
          {words[1]!.text}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.thirdFontKey ?? tpl.fontKey],
            color: tpl.kickerColor ?? "#E2E8F0",
          }}
          className="mt-0.5 text-[7.5px] tracking-[0.14em] opacity-85"
        >
          {words[2]!.text}
        </span>
      </div>
    );
  }

  if (tpl.layoutVariant === "stairs" && words.length >= 2) {
    return (
      <div className="flex w-full max-w-[110px] flex-col gap-0.5 leading-none">
        {words.slice(0, 3).map((w, i) => {
          const isAlt = tpl.alternateFonts && i % 2 === 1;
          const align =
            i === 0 ? "self-start" : i === 1 ? "self-center" : "self-end";
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_CSS_VAR_MAP[isAlt ? (tpl.activeFontKey ?? tpl.fontKey) : tpl.fontKey],
                fontStyle: (isAlt ? tpl.activeItalic : tpl.italic) ? "italic" : "normal",
                color: tpl.textColor,
                fontSize: tpl.id === "word-stairs" ? `${9 + i * 2}px` : "10.5px",
              }}
              className={`${align} font-bold drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]`}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    );
  }

  if (tpl.layoutVariant === "editorial-split" && words.length >= 2) {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 leading-tight">
        <span
          style={{ fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey], color: tpl.textColor }}
          className="text-[9.5px] font-normal tracking-wider opacity-95"
        >
          {words.slice(0, Math.max(1, words.length - 1)).map((w) => w.text).join(" ")}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.activeFontKey ?? tpl.fontKey],
            color: tpl.textColor,
          }}
          className="text-[9px] font-semibold tracking-[0.08em] uppercase"
        >
          {words[words.length - 1]!.text}
        </span>
      </div>
    );
  }

  // Inline / Multi-color / Pill / Box / Underline cards
  const isCaptionCard =
    tpl.boxMode === "caption-pill" || tpl.boxMode === "caption-strip";

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 leading-tight"
      style={
        isCaptionCard
          ? {
              backgroundColor: tpl.boxColor ?? "rgba(15, 23, 42, 0.8)",
              padding: "4px 8px",
              borderRadius: tpl.boxMode === "caption-strip" ? "5px" : "9px",
            }
          : undefined
      }
    >
      {words.map((w, idx) => {
        const isWordActive = Boolean(w.active);
        const isAlt =
          (isWordActive && (tpl.activeFontKey || tpl.activeItalic !== undefined)) ||
          (tpl.alternateFonts && idx % 2 === 1);
        const wordFont = isAlt
          ? FONT_CSS_VAR_MAP[tpl.activeFontKey ?? tpl.fontKey]
          : FONT_CSS_VAR_MAP[tpl.fontKey];
        const wordItalic = isAlt
          ? tpl.activeItalic ?? tpl.italic
          : tpl.italic;
        const wordWeight = isAlt
          ? tpl.activeFontWeight ?? tpl.fontWeight
          : tpl.fontWeight;
        const displayTxt = tpl.uppercase ? w.text.toUpperCase() : w.text;

        let wordColor = tpl.textColor;
        let pillBg: string | undefined;
        let pillBorder: string | undefined;

        if (tpl.boxMode === "paper-tags") {
          pillBg = isWordActive ? tpl.highlightColor : tpl.boxColor ?? "#C2410C";
          wordColor = isWordActive ? tpl.activeTextColor ?? "#FFFFFF" : tpl.textColor;
        } else if (isWordActive) {
          if (tpl.boxMode === "word-pill" || tpl.boxMode === "word-strike") {
            pillBg = tpl.highlightColor;
            wordColor = tpl.activeTextColor ?? "#0B0B0B";
          } else if (tpl.boxMode === "per-word-glass") {
            pillBg = tpl.highlightColor;
            wordColor = tpl.activeTextColor ?? "#FFFFFF";
          } else if (tpl.boxMode === "active-box") {
            pillBg = tpl.boxColor ?? "rgba(34, 197, 94, 0.18)";
            pillBorder = `1px solid ${tpl.boxBorderColor ?? tpl.highlightColor}`;
            wordColor = tpl.activeTextColor ?? "#FFFFFF";
          } else if (tpl.multiColors && tpl.multiColors.length > 0) {
            wordColor = tpl.multiColors[idx % tpl.multiColors.length] ?? tpl.highlightColor;
          } else {
            wordColor = tpl.highlightColor;
          }
        } else if (tpl.boxMode === "word-pill" && tpl.secondaryBoxColor) {
          pillBg = tpl.secondaryBoxColor;
          wordColor = tpl.secondaryTextColor ?? tpl.textColor;
          if (tpl.secondaryBorderColor) {
            pillBorder = `1px solid ${tpl.secondaryBorderColor}`;
          }
        } else if (tpl.boxMode === "per-word-glass") {
          pillBg = tpl.boxColor ?? "rgba(255,255,255,0.12)";
        }

        const tilt = tpl.tiltAlternating
          ? idx % 2 === 0
            ? "rotate(-3deg)"
            : "rotate(2.5deg)"
          : undefined;

        return (
          <span
            key={idx}
            style={{
              fontFamily: wordFont,
              fontWeight: wordWeight,
              fontStyle: wordItalic ? "italic" : "normal",
              color: wordColor,
              backgroundColor: pillBg,
              border: pillBorder,
              borderRadius:
                tpl.boxMode === "word-strike" || tpl.boxMode === "paper-tags"
                  ? "4px"
                  : "6px",
              padding: pillBg ? "1px 4.5px" : undefined,
              borderBottom:
                isWordActive &&
                (tpl.boxMode === "word-underline" || tpl.boxMode === "hand-underline")
                  ? `2px solid ${tpl.highlightColor}`
                  : undefined,
              WebkitTextStroke:
                tpl.boxMode === "word-outline"
                  ? `1px ${isWordActive ? tpl.highlightColor : "#FFFFFF"}`
                  : undefined,
              color:
                tpl.boxMode === "word-outline" && !isWordActive
                  ? "transparent"
                  : wordColor,
              textShadow:
                (isWordActive || tpl.id === "glow-caps") && tpl.glowColor
                  ? `0 0 9px ${tpl.glowColor}`
                  : tpl.strokeWidthRatio && tpl.strokeWidthRatio > 0.14
                    ? "0 1px 0 #000, -1px 0 0 #000, 1px 0 0 #000, 0 -1px 0 #000"
                    : undefined,
              transform: tilt
                ? isWordActive
                  ? `${tilt} scale(1.06)`
                  : tilt
                : isWordActive && (tpl.animation === "pop" || tpl.animation === "bounce")
                  ? "scale(1.08)"
                  : undefined,
            }}
            className="inline-block text-[11px] leading-tight"
          >
            {displayTxt}
          </span>
        );
      })}
    </div>
  );
}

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
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [customPresets, setCustomPresets] = useState<SavedCustomPreset[]>([]);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [fontSearch, setFontSearch] = useState("");

  useEffect(() => {
    try {
      const rawFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (rawFavs) {
        const parsed = JSON.parse(rawFavs);
        if (Array.isArray(parsed)) {
          setFavoriteIds(parsed.filter((x) => typeof x === "string"));
        }
      }
      const rawPresets = localStorage.getItem(CUSTOM_PRESETS_STORAGE_KEY);
      if (rawPresets) {
        const parsed = JSON.parse(rawPresets);
        if (Array.isArray(parsed)) {
          setCustomPresets(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleSaveCustomPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPresetName.trim();
    if (!trimmed) return;
    const item: SavedCustomPreset = {
      id: `preset_${Date.now()}`,
      name: trimmed,
      style: { ...style },
    };
    setCustomPresets((prev) => {
      const next = [item, ...prev].slice(0, 12);
      try {
        localStorage.setItem(CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setNewPresetName("");
  };

  const activeTemplateId = style.templateId ?? style.preset;
  const activeTemplate = CAPTION_TEMPLATES_MAP.get(activeTemplateId);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAPTION_TEMPLATES.filter((t) => {
      if (favoritesOnly && !favoriteIds.includes(t.id)) {
        return false;
      }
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
  }, [selectedCategory, searchQuery, favoritesOnly, favoriteIds]);

  const filteredFonts = useMemo(() => {
    const q = fontSearch.trim().toLowerCase();
    if (!q) return STUDIO_FONT_CATALOG;
    return STUDIO_FONT_CATALOG.filter((f) =>
      `${f.label} ${f.group}`.toLowerCase().includes(q)
    );
  }, [fontSearch]);

  const currentWeight = style.fontWeight ?? activeTemplate?.fontWeight ?? 700;
  const currentUppercase =
    style.uppercase ?? activeTemplate?.uppercase ?? style.preset === "bold-upper";
  const currentCapitalize =
    style.capitalize ?? Boolean(activeTemplate?.capitalize);
  const currentItalic = style.italic ?? Boolean(activeTemplate?.italic);
  const currentTextColor =
    style.textColor ?? activeTemplate?.textColor ?? "#FFFFFF";
  const currentHighlightColor =
    style.highlightColor ?? activeTemplate?.highlightColor ?? "#FACC15";
  const currentDropShadow =
    style.dropShadow ?? (activeTemplate?.shadowBlurRatio !== 0);
  const currentGlow = style.glow ?? Boolean(activeTemplate?.glowColor);
  const currentStroke =
    style.stroke ??
    ((activeTemplate?.strokeWidthRatio ?? 0.14) > 0 &&
      style.preset !== "soft-shadow");
  const currentShine = style.shine ?? Boolean(activeTemplate?.shine);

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
          data-testid="text-style-tab-button"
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
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-3">
          {/* Top Utility Bar: Presets Drawer + Favorites */}
          <div className="flex shrink-0 items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPresetsOpen((o) => !o)}
              data-testid="custom-presets-toggle"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                presetsOpen
                  ? "border-[#0568fd] bg-[#0568fd]/15 text-[#0568fd]"
                  : isDark
                    ? "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                    : "border-black/10 bg-white text-black/75 hover:text-black"
              }`}
            >
              <Bookmark className="h-3 w-3" />
              <span>Saved Looks ({customPresets.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setFavoritesOnly((f) => !f)}
              title="Show favorite templates only"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                favoritesOnly
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-500"
                  : isDark
                    ? "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                    : "border-black/10 bg-white text-black/75"
              }`}
            >
              <Heart className={`h-3 w-3 ${favoritesOnly ? "fill-rose-500" : ""}`} />
              <span>Favs</span>
            </button>
          </div>

          {presetsOpen && (
            <div
              className={`shrink-0 space-y-2 rounded-xl border p-2.5 text-[11px] ${
                isDark
                  ? "border-white/10 bg-black/35"
                  : "border-black/10 bg-white"
              }`}
            >
              <form onSubmit={handleSaveCustomPreset} className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={32}
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  placeholder="Save current look (e.g. Reels Gold)"
                  className={`h-7 min-w-0 flex-1 rounded-lg border px-2 text-[11px] outline-none ${
                    isDark
                      ? "border-white/15 bg-black/40 text-white"
                      : "border-black/15 bg-white text-zinc-900"
                  }`}
                />
                <button
                  type="submit"
                  className="h-7 rounded-lg bg-[#0568fd] px-2.5 text-[11px] font-semibold text-white"
                >
                  Save
                </button>
              </form>
              {customPresets.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {customPresets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setStyle(p.style)}
                      className="rounded-md bg-[#0568fd]/15 px-2 py-0.5 font-medium text-[#0568fd] hover:bg-[#0568fd]/25"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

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
              const isFav = favoriteIds.includes(tpl.id);

              return (
                <div key={tpl.id} className="group flex flex-col text-left">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      setStyle({
                        templateId: tpl.id,
                        preset: tpl.preset,
                        fontKey: undefined,
                        animationOverride: tpl.defaultAnimationVariant ?? undefined,
                        fontWeight: undefined,
                        italic: undefined,
                        uppercase: Boolean(tpl.uppercase),
                        capitalize: Boolean(tpl.capitalize),
                        textColor: tpl.textColor,
                        highlightColor: tpl.highlightColor,
                        dropShadow: undefined,
                        glow: undefined,
                        stroke: undefined,
                        shine: undefined,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.currentTarget.click();
                      }
                    }}
                    data-testid={`preset-${tpl.id}`}
                    className={`relative flex aspect-[16/10] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-[#111114] px-2 text-center transition-all ${
                      active
                        ? "border-[#0568fd] ring-2 ring-[#0568fd]/40"
                        : "border-black/20 hover:border-[#0568fd]/60"
                    }`}
                  >
                    {renderTemplateThumbnail(tpl)}

                    {/* Top-right favorite star/heart */}
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, tpl.id)}
                      aria-label={`Favorite ${tpl.name}`}
                      className={`absolute top-1 left-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/55 text-white transition-opacity ${
                        isFav ? "opacity-100" : "opacity-0 group-hover:opacity-90"
                      }`}
                    >
                      <Heart
                        className={`h-2.5 w-2.5 ${
                          isFav ? "fill-rose-500 text-rose-500" : "text-white/80"
                        }`}
                      />
                    </button>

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
                    {tpl.badge ? (
                      <span
                        className={`shrink-0 rounded px-1 py-0.2 text-[8.5px] font-semibold uppercase ${
                          tpl.badge === "Viral"
                            ? "bg-amber-500/20 text-amber-500"
                            : tpl.badge === "Popular"
                              ? "bg-[#0568fd]/15 text-[#0568fd]"
                              : tpl.badge === "New"
                                ? "bg-emerald-500/15 text-emerald-500"
                                : "bg-zinc-500/15 text-zinc-400"
                        }`}
                      >
                        {tpl.badge}
                      </span>
                    ) : (
                      <span className="shrink-0 font-mono text-[9px] opacity-40">
                        {tpl.fontWeight}
                      </span>
                    )}
                  </div>

                  {/* Inline animation variant selector (FluxoCut-style) when template has variants */}
                  {active && tpl.animationVariants && tpl.animationVariants.length > 0 && (
                    <select
                      aria-label={`${tpl.name} animation variant`}
                      value={style.animationOverride ?? tpl.defaultAnimationVariant ?? tpl.animationVariants[0]}
                      onChange={(e) => setStyle({ animationOverride: e.target.value })}
                      className={`mt-1 h-6 w-full rounded-md border px-1.5 text-[10px] outline-none ${
                        isDark
                          ? "border-white/15 bg-black/50 text-zinc-200"
                          : "border-black/15 bg-white text-zinc-900"
                      }`}
                    >
                      {tpl.animationVariants.map((v) => (
                        <option key={v} value={v}>
                          Anim: {v}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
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
              placeholder={`Search ${CAPTION_TEMPLATES.length} styles (mrbeast, script, stairs)...`}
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
          className={`studio-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-3.5 text-[12px] ${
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
                  fontKey: undefined,
                  animationOverride: undefined,
                  fontWeight: undefined,
                  italic: undefined,
                  uppercase: activeTemplate?.uppercase ?? false,
                  capitalize: Boolean(activeTemplate?.capitalize),
                  textColor: activeTemplate?.textColor ?? "#FFFFFF",
                  highlightColor: activeTemplate?.highlightColor ?? "#FACC15",
                  verticalPositionPercent: 80,
                  horizontalOffsetPercent: 0,
                  fontSizePercent: 6,
                  lineSpacing: undefined,
                  wordSpacingPx: undefined,
                  letterSpacingEm: undefined,
                  dropShadow: undefined,
                  glow: undefined,
                  stroke: undefined,
                  shine: undefined,
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0568fd] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Searchable Font Picker */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-medium opacity-80">Font family</span>
              <span className="font-mono text-[10px] opacity-55">
                {filteredFonts.length} fonts
              </span>
            </div>
            <input
              type="search"
              value={fontSearch}
              onChange={(e) => setFontSearch(e.target.value)}
              placeholder="Filter fonts (Luckiest, Script, Serif...)"
              className={`h-7 w-full rounded-lg border px-2.5 text-[11px] outline-none ${
                isDark
                  ? "border-white/10 bg-black/30 text-white"
                  : "border-black/10 bg-white text-zinc-900"
              }`}
            />
            <select
              aria-label="Font family"
              data-testid="font-family-select"
              value={style.fontKey ?? activeTemplate?.fontKey ?? "noto"}
              onChange={(e) => setStyle({ fontKey: e.target.value })}
              className={`h-8 w-full rounded-xl border px-2.5 text-[12px] outline-none ${
                isDark
                  ? "border-white/12 bg-black/35 text-white"
                  : "border-black/12 bg-white text-zinc-900"
              }`}
            >
              {filteredFonts.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label} ({f.group})
                </option>
              ))}
            </select>
          </div>

          {/* Position & Scale */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="opacity-80">Y Pos</span>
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
                className="mt-1 w-full accent-[#0568fd]"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px]">
                <span className="opacity-80">X Offset</span>
                <span className="font-mono font-semibold text-[#0568fd]">
                  {style.horizontalOffsetPercent ?? 0}%
                </span>
              </div>
              <input
                type="range"
                min={-25}
                max={25}
                step={1}
                value={style.horizontalOffsetPercent ?? 0}
                onChange={(e) =>
                  setStyle({ horizontalOffsetPercent: Number(e.target.value) })
                }
                className="mt-1 w-full accent-[#0568fd]"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="font-medium opacity-80">Font scale</span>
              <span className="font-mono font-semibold text-[#0568fd]">
                {style.fontSizePercent.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={11}
              step={0.5}
              value={style.fontSizePercent}
              onChange={(e) =>
                setStyle({ fontSizePercent: Number(e.target.value) })
              }
              data-testid="font-size-slider"
              className="mt-1 w-full accent-[#0568fd]"
            />
          </div>

          {/* Spacing Controls: Line / Word / Letter */}
          <div className="grid grid-cols-3 gap-2 text-[10.5px]">
            <div>
              <span className="block opacity-75">
                Line {(style.lineSpacing ?? activeTemplate?.lineSpacing ?? 1.28).toFixed(2)}
              </span>
              <input
                type="range"
                min={0.85}
                max={2}
                step={0.05}
                value={style.lineSpacing ?? activeTemplate?.lineSpacing ?? 1.28}
                onChange={(e) => setStyle({ lineSpacing: Number(e.target.value) })}
                className="mt-1 w-full accent-[#0568fd]"
              />
            </div>
            <div>
              <span className="block opacity-75">
                Word +{style.wordSpacingPx ?? 0}px
              </span>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={style.wordSpacingPx ?? 0}
                onChange={(e) => setStyle({ wordSpacingPx: Number(e.target.value) })}
                className="mt-1 w-full accent-[#0568fd]"
              />
            </div>
            <div>
              <span className="block opacity-75">
                Track {(style.letterSpacingEm ?? activeTemplate?.letterSpacingEm ?? 0).toFixed(2)}em
              </span>
              <input
                type="range"
                min={-0.06}
                max={0.25}
                step={0.01}
                value={style.letterSpacingEm ?? activeTemplate?.letterSpacingEm ?? 0}
                onChange={(e) => setStyle({ letterSpacingEm: Number(e.target.value) })}
                className="mt-1 w-full accent-[#0568fd]"
              />
            </div>
          </div>

          {/* Weight */}
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="font-medium opacity-80">Weight</span>
              <span className="font-mono text-[#0568fd]">{currentWeight}</span>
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

          {/* Animation Override */}
          <div>
            <span className="mb-1 block text-[11px] font-medium opacity-80">
              Animation effect
            </span>
            <select
              aria-label="Animation effect"
              value={style.animationOverride ?? "Auto"}
              onChange={(e) => setStyle({ animationOverride: e.target.value })}
              className={`h-8 w-full rounded-xl border px-2.5 text-[12px] outline-none ${
                isDark
                  ? "border-white/12 bg-black/35 text-white"
                  : "border-black/12 bg-white text-zinc-900"
              }`}
            >
              {ANIMATION_OVERRIDE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1 text-[11px] font-medium opacity-80">Base color</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {TEXT_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setStyle({ textColor: hex })}
                    className={`h-5 w-5 rounded-full border-2 ${
                      currentTextColor.toUpperCase() === hex
                        ? "scale-110 border-[#0568fd]"
                        : "border-black/20"
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Base color ${hex}`}
                  />
                ))}
                <label className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-full border border-black/25 bg-conic from-red-500 via-yellow-400 via-emerald-400 via-sky-500 to-violet-500">
                  <input
                    type="color"
                    value={currentTextColor}
                    onChange={(e) => setStyle({ textColor: e.target.value })}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label="Custom base color"
                  />
                </label>
              </div>
            </div>

            <div>
              <p className="mb-1 text-[11px] font-medium opacity-80">Active word</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {ACCENT_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setStyle({ highlightColor: hex })}
                    className={`h-5 w-5 rounded-full border-2 ${
                      currentHighlightColor.toUpperCase() === hex
                        ? "scale-110 border-[#0568fd]"
                        : "border-black/20"
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Active color ${hex}`}
                  />
                ))}
                <label className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-full border border-black/25 bg-conic from-red-500 via-yellow-400 via-emerald-400 via-sky-500 to-violet-500">
                  <input
                    type="color"
                    value={currentHighlightColor}
                    onChange={(e) => setStyle({ highlightColor: e.target.value })}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label="Custom active color"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Case & Effect Toggles */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {[
              {
                label: "UPPERCASE",
                checked: currentUppercase,
                onClick: () =>
                  setStyle({
                    uppercase: !currentUppercase,
                    capitalize: !currentUppercase ? false : currentCapitalize,
                  }),
              },
              {
                label: "Capitalise",
                checked: currentCapitalize,
                onClick: () =>
                  setStyle({
                    capitalize: !currentCapitalize,
                    uppercase: !currentCapitalize ? false : currentUppercase,
                  }),
              },
              {
                label: "Italic",
                checked: currentItalic,
                onClick: () => setStyle({ italic: !currentItalic }),
              },
              {
                label: "Drop Shadow",
                checked: currentDropShadow,
                onClick: () => setStyle({ dropShadow: !currentDropShadow }),
              },
              {
                label: "Glow Bloom",
                checked: currentGlow,
                onClick: () => setStyle({ glow: !currentGlow }),
              },
              {
                label: "Outline Stroke",
                checked: currentStroke,
                onClick: () => setStyle({ stroke: !currentStroke }),
              },
              {
                label: "Shine Sweep",
                checked: currentShine,
                onClick: () => setStyle({ shine: !currentShine }),
                icon: true,
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                role="switch"
                aria-checked={item.checked}
                onClick={item.onClick}
                className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 font-medium transition-colors ${
                  item.checked
                    ? "border-[#0568fd]/60 bg-[#0568fd]/12 text-[#0568fd]"
                    : isDark
                      ? "border-white/10 bg-black/20 text-zinc-300"
                      : "border-black/10 bg-white text-zinc-700"
                }`}
              >
                <span className="inline-flex items-center gap-1 truncate">
                  {item.icon && <Sparkles className="h-3 w-3 shrink-0" />}
                  {item.label}
                </span>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    item.checked ? "bg-[#0568fd]" : "bg-zinc-400/50"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
