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
  type CaptionTemplateCategory,
} from "@/config/captionTemplates";
import {
  CaptionTemplateThumb,
  getTemplateBackdropCss,
} from "@/components/studio/CaptionTemplateThumb";
import { DEFAULT_STYLE_CONFIG } from "@/config/limits";
import {
  clampFontWeight,
  FONT_CSS_VAR_MAP,
  STUDIO_FONT_CATALOG,
  type CaptionFontKey,
} from "@/lib/studio/fonts";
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

const WEIGHT_OPTIONS = [
  { value: 400, label: "Normal" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semi" },
  { value: 700, label: "Bold" },
  { value: 800, label: "Heavy" },
  { value: 900, label: "Black" },
] as const;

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

const FAVORITES_STORAGE_KEY = "kaptions_template_favs_v1";
const CUSTOM_PRESETS_STORAGE_KEY = "kaptions_custom_look_presets_v1";

function toHexColor(color: string | undefined, fallback = "#FFFFFF"): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  const rgba = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(trimmed);
  if (rgba) {
    const toHex = (n: string) =>
      Math.max(0, Math.min(255, Number.parseInt(n, 10)))
        .toString(16)
        .padStart(2, "0");
    return `#${toHex(rgba[1]!)}${toHex(rgba[2]!)}${toHex(rgba[3]!)}`;
  }
  return fallback;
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
          ? "border-white/[0.08] bg-[#11141a] text-zinc-100"
          : "border-black/[0.07] bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      }`}
    >
      {/* Top Tabs: Templates | Text Style */}
      <div
        className={`grid h-11 shrink-0 grid-cols-2 border-b text-[12.5px] font-medium ${
          isDark ? "border-white/[0.08]" : "border-slate-100"
        }`}
      >
        <button
          type="button"
          onClick={() => setTab("templates")}
          className={`flex h-full items-center justify-center gap-1.5 border-b-2 transition-colors ${
            tab === "templates"
              ? "border-[#0568fd] font-semibold text-[#0568fd]"
              : isDark
                ? "border-transparent text-zinc-400 hover:text-zinc-200"
                : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <span>Templates</span>
          <span
            data-testid="template-count-badge"
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
              tab === "templates"
                ? "bg-[#0568fd]/10 text-[#0568fd]"
                : isDark
                  ? "bg-white/[0.07] text-zinc-400"
                  : "bg-slate-100 text-slate-500"
            }`}
          >
            {CAPTION_TEMPLATES.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab("text")}
          data-testid="text-style-tab-button"
          className={`flex h-full items-center justify-center border-b-2 transition-colors ${
            tab === "text"
              ? "border-[#0568fd] font-semibold text-[#0568fd]"
              : isDark
                ? "border-transparent text-zinc-400 hover:text-zinc-200"
                : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Text Style
        </button>
      </div>

      {tab === "templates" ? (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden p-3">
          {/* Top Search Input */}
          <label className="relative shrink-0">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 ${
                isDark ? "text-zinc-500" : "text-slate-400"
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${CAPTION_TEMPLATES.length} caption styles...`}
              className={`h-8 w-full rounded-xl border pl-8 pr-3 text-[12px] outline-none transition-colors ${
                isDark
                  ? "border-white/[0.08] bg-[#0a0c10] text-white placeholder:text-zinc-500 focus:border-[#0568fd]"
                  : "border-slate-200/90 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-[#0568fd] focus:bg-white"
              }`}
            />
          </label>

          {/* Clean Filter Row: Category Select + Favs + Saved Looks */}
          <div className="flex shrink-0 items-center gap-1.5">
            <select
              aria-label="Filter template category"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as "All" | CaptionTemplateCategory)
              }
              className={`h-8 min-w-0 flex-1 rounded-xl border px-2.5 text-[11.5px] font-medium outline-none transition-colors ${
                isDark
                  ? "border-white/[0.08] bg-white/[0.04] text-zinc-200 focus:border-[#0568fd]"
                  : "border-slate-200/90 bg-slate-50 text-slate-700 focus:border-[#0568fd]"
              }`}
            >
              <option value="All">All Styles ({CAPTION_TEMPLATES.length})</option>
              {CAPTION_TEMPLATE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFavoritesOnly((f) => !f)}
              title="Favorite styles"
              aria-label="Show favorite styles"
              className={`inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-xl border px-2.5 text-[11px] font-medium transition-colors ${
                favoritesOnly
                  ? "border-rose-500/40 bg-rose-500/12 text-rose-500"
                  : isDark
                    ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                    : "border-slate-200/90 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? "fill-rose-500" : ""}`} />
            </button>

            <button
              type="button"
              onClick={() => setPresetsOpen((o) => !o)}
              data-testid="custom-presets-toggle"
              title={`Saved Looks (${customPresets.length})`}
              aria-label={`Saved Looks (${customPresets.length})`}
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-medium transition-colors ${
                presetsOpen
                  ? "border-[#0568fd]/40 bg-[#0568fd]/10 text-[#0568fd]"
                  : isDark
                    ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                    : "border-slate-200/90 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px]">{customPresets.length}</span>
            </button>
          </div>

          {presetsOpen && (
            <div
              className={`shrink-0 space-y-2 rounded-xl border p-2.5 text-[11px] ${
                isDark
                  ? "border-white/[0.08] bg-[#0a0c10]"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <form onSubmit={handleSaveCustomPreset} className="flex gap-1.5">
                <input
                  type="text"
                  maxLength={32}
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  placeholder="Save look name..."
                  className={`h-7 min-w-0 flex-1 rounded-lg border px-2 text-[11px] outline-none ${
                    isDark
                      ? "border-white/15 bg-black/40 text-white"
                      : "border-slate-200 bg-white text-slate-900"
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
                      className="rounded-md bg-[#0568fd]/12 px-2 py-0.5 font-medium text-[#0568fd] hover:bg-[#0568fd]/20"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2-Column Scrollable Visual Template Specimen Grid */}
          <div
            data-testid="template-cards-grid"
            className={`studio-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto overflow-x-hidden pr-0.5 ${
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
                        lineSpacing: undefined,
                        wordSpacingPx: undefined,
                        letterSpacingEm: undefined,
                        dropShadow: undefined,
                        glow: undefined,
                        stroke: undefined,
                        strokeWidthRatio: undefined,
                        strokeColor: undefined,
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
                    style={{ background: getTemplateBackdropCss(tpl) }}
                    className={`relative flex aspect-[16/10] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border text-center transition-all duration-150 ${
                      active
                        ? "border-[#0568fd] ring-2 ring-[#0568fd]/40"
                        : isDark
                          ? "border-white/10 hover:-translate-y-0.5 hover:border-white/30"
                          : "border-black/10 hover:-translate-y-0.5 hover:border-[#0568fd]/50"
                    }`}
                  >
                    <CaptionTemplateThumb template={tpl} size="compact" />

                    {/* Hover Favorite Button */}
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, tpl.id)}
                      aria-label={`Favorite ${tpl.name}`}
                      className={`absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/55 text-white transition-opacity ${
                        isFav ? "opacity-100" : "opacity-0 group-hover:opacity-95"
                      }`}
                    >
                      <Heart
                        className={`h-2.5 w-2.5 ${
                          isFav ? "fill-rose-500 text-rose-500" : "text-white/85"
                        }`}
                      />
                    </button>

                    {active && (
                      <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0568fd] text-white shadow">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <span
                    className={`mt-1.5 truncate px-0.5 text-[11px] font-medium ${
                      active
                        ? "text-[#0568fd]"
                        : isDark
                          ? "text-zinc-300"
                          : "text-slate-700"
                    }`}
                  >
                    {tpl.name}
                  </span>

                  {/* Animation variant selector when template offers choices */}
                  {active && tpl.animationVariants && tpl.animationVariants.length > 0 && (
                    <select
                      aria-label={`${tpl.name} animation variant`}
                      value={style.animationOverride ?? tpl.defaultAnimationVariant ?? tpl.animationVariants[0]}
                      onChange={(e) => setStyle({ animationOverride: e.target.value })}
                      className={`mt-1 h-6 w-full rounded-lg border px-1.5 text-[10px] outline-none ${
                        isDark
                          ? "border-white/15 bg-black/50 text-zinc-200"
                          : "border-slate-200 bg-slate-50 text-slate-800"
                      }`}
                    >
                      {tpl.animationVariants.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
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
                  verticalPositionPercent: DEFAULT_STYLE_CONFIG.verticalPositionPercent,
                  horizontalOffsetPercent: 0,
                  fontSizePercent: DEFAULT_STYLE_CONFIG.fontSizePercent,
                  lineSpacing: undefined,
                  wordSpacingPx: undefined,
                  letterSpacingEm: undefined,
                  dropShadow: undefined,
                  glow: undefined,
                  stroke: undefined,
                  strokeWidthRatio: undefined,
                  strokeColor: undefined,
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
              className={`h-8 w-full rounded-xl border px-2.5 text-[11.5px] outline-none ${
                isDark
                  ? "border-white/[0.08] bg-[#0a0c10] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 focus:border-[#0568fd] focus:bg-white"
              }`}
            />
            <select
              aria-label="Font family"
              data-testid="font-family-select"
              value={style.fontKey ?? activeTemplate?.fontKey ?? "noto"}
              onChange={(e) => setStyle({ fontKey: e.target.value })}
              className={`h-8 w-full rounded-xl border px-2.5 text-[12px] outline-none ${
                isDark
                  ? "border-white/[0.08] bg-white/[0.04] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900"
              }`}
            >
              {filteredFonts.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label} ({f.group})
                </option>
              ))}
            </select>
            <div
              className="flex h-10 items-center justify-center rounded-xl border border-white/10 px-3 text-[15px] text-white"
              style={{
                background: activeTemplate ? getTemplateBackdropCss(activeTemplate) : "#0f172a",
                fontFamily: FONT_CSS_VAR_MAP[(style.fontKey ?? activeTemplate?.fontKey ?? "noto") as CaptionFontKey],
                fontWeight: clampFontWeight(
                  (style.fontKey ?? activeTemplate?.fontKey ?? "noto") as CaptionFontKey,
                  currentWeight
                ),
                fontStyle: currentItalic ? "italic" : "normal",
              }}
            >
              Aa · Create bold captions
            </div>
          </div>

          {/* Position & Scale */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="flex justify-between text-[11px]">
                <span className="opacity-80">Vertical position</span>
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
                <span className="opacity-80">Horizontal shift</span>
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
              <span className="font-medium opacity-80">Text size</span>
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
              <span className="block opacity-75">Line gap</span>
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
              <span className="block opacity-75">Word gap</span>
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
              <span className="block opacity-75">Letter gap</span>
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
              <span className="font-medium opacity-80">Text thickness</span>
            </div>
            <div
              className={`grid grid-cols-3 gap-1 rounded-xl border p-1 text-[10.5px] ${
                isDark ? "border-white/[0.08] bg-black/25" : "border-slate-200/80 bg-slate-100/80"
              }`}
            >
              {WEIGHT_OPTIONS.map((w) => (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => setStyle({ fontWeight: w.value })}
                  className={`rounded-lg py-1 font-medium transition-colors ${
                    currentWeight === w.value
                      ? "bg-[#0568fd] text-white"
                      : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {w.label}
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
                  ? "border-white/[0.08] bg-white/[0.04] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900"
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
                    value={toHexColor(currentTextColor, "#FFFFFF")}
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
                    value={toHexColor(currentHighlightColor, "#FACC15")}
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
                    ? "border-[#0568fd]/40 bg-[#0568fd]/10 text-[#0568fd]"
                    : isDark
                      ? "border-white/[0.08] bg-white/[0.03] text-zinc-300"
                      : "border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100"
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
