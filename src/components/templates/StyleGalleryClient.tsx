"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import {
  CAPTION_TEMPLATE_CATEGORIES,
  CAPTION_TEMPLATES,
  CAPTION_TEMPLATES_MAP,
  type CaptionFontKey,
  type CaptionTemplateCategory,
} from "@/config/captionTemplates";
import {
  CaptionTemplateThumb,
  getTemplateBackdropCss,
} from "@/components/studio/CaptionTemplateThumb";
import { renderCaption } from "@/engine/renderCaption";
import {
  clampFontWeight,
  DEFAULT_CAPTION_FONT_FAMILY,
  preloadCaptionFonts,
  resolveStudioFontFamilies,
} from "@/lib/studio/fonts";
import type { Caption, Word } from "@/types/caption";

const SAMPLES = [
  {
    label: "Creator Hook (English)",
    words: ["Every", "great", "story", "hits"],
  },
  {
    label: "Telugu + English (Roman)",
    words: ["Ee", "video", "sync", "lo", "undi"],
  },
  {
    label: "Hindi + English (Mixed)",
    words: ["इस", "video", "में", "perfect", "timing"],
  },
  {
    label: "Tamil + English (Roman)",
    words: ["Indha", "sync", "super", "irukku"],
  },
] as const;

const WORD_DURATION_SEC = 0.52;

function buildSampleCaption(words: readonly string[]): Caption {
  const timed: Word[] = words.map((text, idx) => ({
    id: `preview_${idx}`,
    text,
    start: idx * WORD_DURATION_SEC,
    end: (idx + 1) * WORD_DURATION_SEC,
  }));
  return {
    id: "preview_cap",
    words: timed,
    start: 0,
    end: timed.length * WORD_DURATION_SEC,
  };
}

export function StyleGalleryClient() {
  const [templateId, setTemplateId] = useState("red-signature");
  const [category, setCategory] = useState<"All" | CaptionTemplateCategory>("All");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeWord, setActiveWord] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [posPercent, setPosPercent] = useState(56);
  const [fontScalePct, setFontScalePct] = useState(9.5);
  const [fontRevision, setFontRevision] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fontMapRef = useRef<Partial<Record<CaptionFontKey, string>>>({});
  const fallbackFontRef = useRef<string>(DEFAULT_CAPTION_FONT_FAMILY);

  const sample = SAMPLES[sampleIdx] ?? SAMPLES[0];
  const sampleCaption = useMemo(
    () => buildSampleCaption(sample.words),
    [sample.words]
  );
  const tpl = CAPTION_TEMPLATES_MAP.get(templateId) ?? CAPTION_TEMPLATES[0]!;

  const visibleTemplates = useMemo(
    () =>
      CAPTION_TEMPLATES.filter(
        (t) => category === "All" || t.category === category
      ),
    [category]
  );

  // Resolve and preload the active template's fonts so the live canvas is 100% accurate
  useEffect(() => {
    let cancelled = false;
    const resolved = resolveStudioFontFamilies();
    fallbackFontRef.current = resolved.fallbackFamily;
    fontMapRef.current = resolved.fontMap;

    void preloadCaptionFonts(
      [tpl.fontKey, tpl.activeFontKey, tpl.thirdFontKey, "noto"],
      resolved.fontMap
    ).then(() => {
      if (!cancelled) setFontRevision((r) => r + 1);
    });

    const onLoadingDone = () => {
      if (!cancelled) setFontRevision((r) => r + 1);
    };
    if (typeof document !== "undefined" && document.fonts?.addEventListener) {
      document.fonts.addEventListener("loadingdone", onLoadingDone);
      return () => {
        cancelled = true;
        document.fonts.removeEventListener("loadingdone", onLoadingDone);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [tpl.fontKey, tpl.activeFontKey, tpl.thirdFontKey]);

  // Smooth live Canvas playback loop using the exact production renderCaption() engine
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const totalDur = Math.max(WORD_DURATION_SEC, sampleCaption.end);
    let rafId: number | null = null;
    const startTs = performance.now();

    const drawAt = (timeSec: number) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderCaption(
        ctx,
        sampleCaption,
        timeSec,
        {
          preset: tpl.preset,
          templateId: tpl.id,
          verticalPositionPercent: posPercent,
          fontSizePercent: fontScalePct,
          uppercase: Boolean(tpl.uppercase),
          capitalize: Boolean(tpl.capitalize),
          textColor: tpl.textColor,
          highlightColor: tpl.highlightColor,
          fontFamily: fallbackFontRef.current,
          fontFamilies: fontMapRef.current,
        },
        rect.width,
        rect.height
      );
    };

    const tick = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      const t = elapsed % totalDur;
      drawAt(t);
      const idx = Math.min(
        sample.words.length - 1,
        Math.floor(t / WORD_DURATION_SEC)
      );
      setActiveWord((prev) => (prev === idx ? prev : idx));
      rafId = window.requestAnimationFrame(tick);
    };

    if (isPlaying) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      const frozenTime =
        Math.min(sample.words.length - 1, activeWord) * WORD_DURATION_SEC +
        0.22;
      drawAt(frozenTime);
    }

    const observer = new ResizeObserver(() => {
      if (!isPlaying) {
        const frozenTime =
          Math.min(sample.words.length - 1, activeWord) * WORD_DURATION_SEC +
          0.22;
        drawAt(frozenTime);
      }
    });
    observer.observe(stage);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [
    isPlaying,
    activeWord,
    sampleCaption,
    sample.words.length,
    tpl,
    posPercent,
    fontScalePct,
    fontRevision,
  ]);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.95fr]">
        {/* True 1:1 Production HTML5 Canvas Preview */}
        <div className="flex flex-col gap-3">
          <div
            ref={stageRef}
            className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[28px] border border-[var(--color-line)] bg-[#0b0b0b]"
          >
            <img
              src="/asserts/hero-wave.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/20"
            />
            <canvas
              ref={canvasRef}
              className="pointer-events-none relative z-10 h-full w-full"
            />
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause animation preview" : "Play animation preview"}
              className="absolute right-4 bottom-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur hover:bg-black/85"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Live
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Paused
                </>
              )}
            </button>
          </div>

          {/* Clickable Word Timing Strip */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-[var(--color-fg-subtle)]">
              Jump word:
            </span>
            {sample.words.map((w, idx) => (
              <button
                key={`${w}-${idx}`}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveWord(idx);
                }}
                className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  activeWord === idx
                    ? "bg-[#0568fd] text-white"
                    : "border border-[var(--color-line)] bg-[var(--color-card)] text-[var(--color-fg)] hover:border-[var(--color-line-strong)]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {/* Live Inspector Quick Controls */}
        <div className="space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)]">
              Active Template ({CAPTION_TEMPLATES.length} Built-In Styles)
            </p>
            <div className="mt-1 flex items-center gap-2">
              <p className="heading text-[22px] text-[var(--color-fg)]">
                {tpl.name}
              </p>
              {tpl.badge && (
                <span className="rounded-md bg-[#0568fd]/12 px-2 py-0.5 text-[10.5px] font-semibold uppercase text-[#0568fd]">
                  {tpl.badge}
                </span>
              )}
            </div>
            <p className="mt-1 font-mono text-[11px] text-[var(--color-accent)]">
              {tpl.category} · {tpl.fontKey} ({clampFontWeight(tpl.fontKey, tpl.fontWeight)}) · {tpl.animation} · {tpl.boxMode}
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
              min={25}
              max={88}
              value={posPercent}
              onChange={(e) => setPosPercent(Number(e.target.value))}
              className="accent-[#0568fd]"
            />
          </label>

          <label className="flex flex-col gap-1 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">
              Canvas Text Scale ({fontScalePct.toFixed(1)}%)
            </span>
            <input
              type="range"
              min={5}
              max={13}
              step={0.5}
              value={fontScalePct}
              onChange={(e) => setFontScalePct(Number(e.target.value))}
              className="accent-[#0568fd]"
            />
          </label>

          <p className="text-[12px] text-[var(--color-fg-subtle)]">
            Rendered with the exact production HTML5 Canvas engine used inside Studio and 1080p MP4 export.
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

      {/* Category Filter + Full Templates Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("All")}
            className={`rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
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
              className={`rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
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
                className={`group flex flex-col rounded-2xl border p-2 text-left transition-all ${
                  selected
                    ? "border-[#0568fd] bg-[#dfeaff]/45 ring-2 ring-[#0568fd]/30"
                    : "border-[var(--color-line)] bg-[var(--color-card)] hover:-translate-y-px hover:border-[var(--color-line-strong)]"
                }`}
              >
                <div
                  style={{ background: getTemplateBackdropCss(item) }}
                  className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 px-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                >
                  <CaptionTemplateThumb template={item} size="regular" />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 px-1">
                  <span className="truncate text-[12.5px] font-semibold text-[var(--color-fg)]">
                    {item.name}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--color-fg-muted)]">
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
