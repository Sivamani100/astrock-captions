import { describe, expect, it, vi } from "vitest";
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
});
