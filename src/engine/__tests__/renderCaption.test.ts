import { describe, expect, it, vi } from "vitest";
import {
  CAPTION_TEMPLATES,
  CAPTION_TEMPLATES_MAP,
} from "@/config/captionTemplates";
import {
  computePopScale,
  layoutCaptionLines,
  renderCaption,
} from "@/engine/renderCaption";
import {
  clampFontWeight,
  FONT_AVAILABLE_WEIGHTS,
} from "@/lib/studio/fonts";
import type { Caption, CaptionStyleConfig, Word } from "@/types/caption";

function makeFakeCtx(charWidthPx = 14) {
  const calls = {
    strokeText: [] as Array<{ text: string; fillStyle: string; font: string }>,
    fillText: [] as Array<{ text: string; fillStyle: string; font: string }>,
    scales: [] as Array<[number, number]>,
  };

  let currentFont = "700 20px sans-serif";
  let currentFill = "#FFFFFF";
  const fontScale = () => {
    const m = /(\d+(?:\.\d+)?)px/.exec(currentFont);
    return m ? Number.parseFloat(m[1]!) / 20 : 1;
  };

  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    rect: vi.fn(),
    roundRect: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn((sx: number, sy: number) => {
      calls.scales.push([sx, sy]);
    }),
    measureText: (text: string) => ({
      width: text.length * charWidthPx * fontScale(),
    }),
    strokeText: vi.fn((text: string) => {
      calls.strokeText.push({ text, fillStyle: currentFill, font: currentFont });
    }),
    fillText: vi.fn((text: string) => {
      calls.fillText.push({ text, fillStyle: currentFill, font: currentFont });
    }),
    set font(v: string) {
      currentFont = v;
    },
    get font() {
      return currentFont;
    },
    set fillStyle(v: string) {
      currentFill = v;
    },
    get fillStyle() {
      return currentFill;
    },
    textBaseline: "middle",
    textAlign: "center",
    lineJoin: "round",
    miterLimit: 2,
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    lineWidth: 1,
    strokeStyle: "#000",
  };

  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    calls,
  };
}

function makeCaption(texts: string[]): Caption {
  const words: Word[] = texts.map((text, idx) => ({
    id: `w_${idx}`,
    text,
    start: idx * 0.5,
    end: idx * 0.5 + 0.4,
  }));
  return {
    id: "cap_0",
    words,
    start: words[0]!.start,
    end: words[words.length - 1]!.end,
  };
}

describe("computePopScale", () => {
  it("scales from 1.0 to 1.15 over 120 ms and stays at 1.15", () => {
    expect(computePopScale(-0.1)).toBe(1);
    expect(computePopScale(0)).toBe(1);
    const mid = computePopScale(0.06);
    expect(mid).toBeGreaterThan(1.0);
    expect(mid).toBeLessThan(1.15);
    expect(computePopScale(0.12)).toBeCloseTo(1.15, 6);
    expect(computePopScale(0.3)).toBeCloseTo(1.15, 6);
  });
});

describe("layoutCaptionLines and renderCaption", () => {
  it("wraps captions to at most 2 lines and shrinks font if a word is very wide", () => {
    const { ctx } = makeFakeCtx(16);
    const words = makeCaption([
      "SuperLongWordThatNeedsShrinkingOnPortrait",
      "anotherWord",
    ]).words;

    const layout = layoutCaptionLines(ctx, words, 260, 32, "sans-serif", 1.15);
    expect(layout.lines.length).toBeLessThanOrEqual(2);
    expect(layout.fontSize).toBeLessThan(32);

    for (const line of layout.lines) {
      const totalWidth = line.reduce((sum, w) => sum + w.width, 0);
      expect(totalWidth * 1.15).toBeLessThanOrEqual(260.5);
    }
  });

  it("renders clean, highlight, and pop styles with accurate active word highlighting", () => {
    const caption = makeCaption(["Hello", "Telugu", "friends"]);
    const baseStyle: CaptionStyleConfig = {
      preset: "highlight",
      verticalPositionPercent: 80,
      fontSizePercent: 6,
    };

    const h = makeFakeCtx(10);
    renderCaption(h.ctx, caption, 0.6, baseStyle, 640, 360);
    expect(h.calls.fillText.map((c) => [c.text, c.fillStyle])).toEqual([
      ["Hello", "#FFFFFF"],
      ["Telugu", "#FACC15"],
      ["friends", "#FFFFFF"],
    ]);
    expect(h.calls.scales).toHaveLength(0);

    const p = makeFakeCtx(10);
    renderCaption(
      p.ctx,
      caption,
      0.62,
      { ...baseStyle, preset: "pop" },
      640,
      360
    );
    expect(p.calls.scales).toHaveLength(1);
    expect(p.calls.scales[0]![0]).toBeCloseTo(1.15, 6);

    const c = makeFakeCtx(10);
    renderCaption(
      c.ctx,
      caption,
      0.6,
      { ...baseStyle, preset: "clean" },
      640,
      360
    );
    expect(c.calls.fillText.every((x) => x.fillStyle === "#FFFFFF")).toBe(true);
  });

  it("provides 80 modern templates including signature stacked-overlap script styles cleanly", () => {
    expect(CAPTION_TEMPLATES.length).toBeGreaterThanOrEqual(80);
    const uniqueIds = new Set(CAPTION_TEMPLATES.map((t) => t.id));
    expect(uniqueIds.size).toBe(CAPTION_TEMPLATES.length);

    const caption = makeCaption(["Your", "creative", "story"]);
    const tpl = CAPTION_TEMPLATES_MAP.get("center-script")!;
    expect(tpl.activeFontKey).toBe("caveat");

    const scriptRender = makeFakeCtx(10);
    renderCaption(
      scriptRender.ctx,
      caption,
      0.6,
      {
        preset: tpl.preset,
        templateId: tpl.id,
        verticalPositionPercent: 80,
        fontSizePercent: 6,
        fontFamilies: {
          bricolage: '"Bricolage", sans-serif',
          caveat: '"Caveat", cursive',
        },
      },
      720,
      1280
    );

    expect(scriptRender.calls.fillText.map((c) => [c.text, c.fillStyle])).toEqual([
      ["Your", "#FFFFFF"],
      ["creative", "#EF4444"],
      ["story", "#FFFFFF"],
    ]);
    expect(scriptRender.calls.fillText[1]!.font).toContain('"Caveat", cursive');

    const sigTpl = CAPTION_TEMPLATES_MAP.get("signature-trending-gold")!;
    const stackRender = makeFakeCtx(10);
    renderCaption(
      stackRender.ctx,
      makeCaption(["Trending", "Subtitle"]),
      0.1,
      {
        preset: sigTpl.preset,
        templateId: sigTpl.id,
        verticalPositionPercent: 80,
        fontSizePercent: 6,
        fontFamilies: {
          montserrat: '"Montserrat", sans-serif',
          "alex-brush": '"Alex Brush", cursive',
        },
      },
      720,
      1280
    );
    expect(stackRender.calls.fillText.map((c) => c.text)).toEqual(["SUBTITLE", "Trending"]);

    // Verify new FluxoCut-grade layout compositions render cleanly
    for (const tid of ["mint-pop", "magazine", "typo-stairs", "mrbeast", "tiktok", "paper-tags"]) {
      const targetTpl = CAPTION_TEMPLATES_MAP.get(tid)!;
      expect(targetTpl).toBeDefined();
      const mockRender = makeFakeCtx(10);
      renderCaption(
        mockRender.ctx,
        caption,
        0.6,
        {
          preset: targetTpl.preset,
          templateId: targetTpl.id,
          verticalPositionPercent: 80,
          fontSizePercent: 6,
          capitalize: true,
        },
        1080,
        1920
      );
      expect(mockRender.calls.fillText.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("enforces weight hygiene, contrast safety, diverse previews, and clean rendering across all 120 templates", () => {
    expect(CAPTION_TEMPLATES).toHaveLength(120);

    // Every template uses a real loaded weight (zero faux-bold)
    for (const tpl of CAPTION_TEMPLATES) {
      expect(FONT_AVAILABLE_WEIGHTS[tpl.fontKey]).toContain(tpl.fontWeight);
      if (tpl.activeFontKey && tpl.activeFontWeight) {
        expect(FONT_AVAILABLE_WEIGHTS[tpl.activeFontKey]).toContain(
          tpl.activeFontWeight
        );
      }
      // Never double-dim with translucent textColor + dimInactiveAlpha
      if (tpl.dimInactiveAlpha !== undefined && tpl.dimInactiveAlpha < 0.7) {
        expect(tpl.textColor.startsWith("rgba(")).toBe(false);
      }
    }

    // Chip active & inactive pills must be visually distinct
    const chip = CAPTION_TEMPLATES_MAP.get("chip")!;
    expect(chip.secondaryBoxColor).not.toBe(chip.highlightColor);
    expect(chip.secondaryTextColor).not.toBe(chip.activeTextColor);

    // Weight clamping snaps single-weight display/script fonts strictly to 400
    expect(clampFontWeight("anton", 700)).toBe(400);
    expect(clampFontWeight("alex-brush", 900)).toBe(400);
    expect(clampFontWeight("outfit", 400)).toBe(600);
    expect(clampFontWeight("montserrat", 800)).toBe(800);

    // No typo placeholder copy and no repetitive preview strings
    const phraseCounts = new Map<string, number>();
    for (const tpl of CAPTION_TEMPLATES) {
      const phrase = tpl.previewWords.map((w) => w.text.toLowerCase()).join(" ");
      expect(phrase).not.toContain("salpse");
      phraseCounts.set(phrase, (phraseCounts.get(phrase) ?? 0) + 1);
    }
    for (const count of phraseCounts.values()) {
      expect(count).toBeLessThanOrEqual(2);
    }

    // script-bottom-center preserves top-to-bottom reading order
    const neonScript = CAPTION_TEMPLATES_MAP.get("neon-script")!;
    const nsRender = makeFakeCtx(10);
    renderCaption(
      nsRender.ctx,
      makeCaption(["Late", "night", "vibes", "live"]),
      0.1,
      {
        preset: neonScript.preset,
        templateId: neonScript.id,
        verticalPositionPercent: 80,
        fontSizePercent: 6,
      },
      1080,
      1920
    );
    // Active glow word emits multi-pass neon bloom layers; deduplicated order stays top-to-bottom
    const uniqueOrder = nsRender.calls.fillText
      .map((c) => c.text)
      .filter((txt, idx, arr) => idx === 0 || txt !== arr[idx - 1]);
    expect(uniqueOrder).toEqual(["Late", "night", "vibes", "live"]);
    // Confirm multi-pass glow fired on the active word ("Late")
    expect(nsRender.calls.fillText.filter((c) => c.text === "Late").length).toBeGreaterThanOrEqual(2);

    // Smoke-render every single template cleanly at 9:16 portrait & 16:9 landscape
    const sample = makeCaption(["Create", "bold", "stories", "daily"]);
    for (const tpl of CAPTION_TEMPLATES) {
      const pRender = makeFakeCtx(10);
      renderCaption(
        pRender.ctx,
        sample,
        0.65,
        {
          preset: tpl.preset,
          templateId: tpl.id,
          verticalPositionPercent: 80,
          fontSizePercent: 6,
        },
        1080,
        1920
      );
      const totalDraws = pRender.calls.fillText.length + pRender.calls.strokeText.length;
      expect(totalDraws).toBeGreaterThanOrEqual(1);

      const lRender = makeFakeCtx(10);
      renderCaption(
        lRender.ctx,
        sample,
        0.65,
        {
          preset: tpl.preset,
          templateId: tpl.id,
          verticalPositionPercent: 80,
          fontSizePercent: 6,
        },
        1920,
        1080
      );
      expect(lRender.calls.fillText.length + lRender.calls.strokeText.length).toBeGreaterThanOrEqual(1);
    }

    // Verify new modern minimal/glass/editorial presets render with clean geometry & 2-tier editorial split
    for (const tid of ["apple-focus", "frosted-strip", "milk-capsule", "fraunces-editorial", "dm-editorial-dual", "barlow-punch", "whisper-script"]) {
      const modernTpl = CAPTION_TEMPLATES_MAP.get(tid)!;
      expect(modernTpl).toBeDefined();
      const modernRender = makeFakeCtx(10);
      renderCaption(
        modernRender.ctx,
        makeCaption(["Simple", "modern", "clean"]),
        0.65,
        {
          preset: modernTpl.preset,
          templateId: modernTpl.id,
          verticalPositionPercent: 80,
          fontSizePercent: 6,
        },
        1920,
        1080
      );
      expect(modernRender.calls.fillText.length).toBeGreaterThanOrEqual(3);
    }
  });
});
