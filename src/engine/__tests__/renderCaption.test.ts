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
    expect(stackRender.calls.fillText.map((c) => c.text)).toEqual(["Subtitle", "Trending"]);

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
});
