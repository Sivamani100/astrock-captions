import { findActiveWordIndex } from "@/engine/groupCaptions";
import type { Caption, CaptionStyleConfig, Word } from "@/types/caption";

export const DEFAULT_CAPTION_FONT_FAMILY =
  '"Noto Sans", "Noto Sans Telugu", "Noto Sans Devanagari", "Noto Sans Tamil", system-ui, sans-serif';

export type CaptionRenderStyle = CaptionStyleConfig & {
  fontFamily?: string;
};

export type PositionedWord = {
  word: Word;
  index: number;
  width: number;
};

export type CaptionLayout = {
  fontSize: number;
  lineHeight: number;
  lines: PositionedWord[][];
};

const POP_DURATION_SECONDS = 0.12;
const POP_MAX_SCALE = 1.15;

export function computePopScale(elapsedSeconds: number): number {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    return 1;
  }
  const progress = Math.min(1, elapsedSeconds / POP_DURATION_SECONDS);
  const eased = 1 - Math.pow(1 - progress, 3);
  return 1 + (POP_MAX_SCALE - 1) * eased;
}

function measureWordWidths(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  fontSize: number,
  fontFamily: string
): { widths: number[]; spaceWidth: number } {
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  const spaceWidth = ctx.measureText(" ").width;
  const widths = words.map((w) => ctx.measureText(w.text).width);
  return { widths, spaceWidth };
}

function sumLineWidth(
  widths: readonly number[],
  startIdx: number,
  endIdx: number,
  spaceWidth: number
): number {
  if (endIdx <= startIdx) return 0;
  let total = 0;
  for (let i = startIdx; i < endIdx; i++) {
    total += widths[i] ?? 0;
    if (i > startIdx) total += spaceWidth;
  }
  return total;
}

function splitIntoAtMostTwoLines(
  words: readonly Word[],
  widths: readonly number[],
  spaceWidth: number,
  maxLineWidth: number
): PositionedWord[][] | null {
  if (words.length === 0) return [];

  const singleLineWidth = sumLineWidth(widths, 0, words.length, spaceWidth);
  if (singleLineWidth <= maxLineWidth) {
    return [
      words.map((word, index) => ({
        word,
        index,
        width: widths[index] ?? 0,
      })),
    ];
  }

  if (words.length === 1) {
    return null;
  }

  let bestSplit = -1;
  let bestDiff = Number.POSITIVE_INFINITY;

  for (let split = 1; split < words.length; split++) {
    const w1 = sumLineWidth(widths, 0, split, spaceWidth);
    const w2 = sumLineWidth(widths, split, words.length, spaceWidth);
    if (w1 <= maxLineWidth && w2 <= maxLineWidth) {
      const diff = Math.abs(w1 - w2);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplit = split;
      }
    }
  }

  if (bestSplit > 0) {
    return [
      words.slice(0, bestSplit).map((word, idx) => ({
        word,
        index: idx,
        width: widths[idx] ?? 0,
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: widths[bestSplit + idx] ?? 0,
      })),
    ];
  }

  return null;
}

export function layoutCaptionLines(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  maxLineWidth: number,
  initialFontSize: number,
  fontFamily: string,
  maxWordScale = 1
): CaptionLayout {
  let fontSize = Math.max(8, initialFontSize);
  const safeMaxWidth = Math.max(16, maxLineWidth / maxWordScale);

  // Shrink font size until all words fit inside at most 2 lines within safeMaxWidth
  for (let step = 0; step < 14; step++) {
    const { widths, spaceWidth } = measureWordWidths(
      ctx,
      words,
      fontSize,
      fontFamily
    );
    const split = splitIntoAtMostTwoLines(
      words,
      widths,
      spaceWidth,
      safeMaxWidth
    );
    if (split) {
      return {
        fontSize,
        lineHeight: fontSize * 1.28,
        lines: split,
      };
    }
    fontSize = Math.max(6, fontSize * 0.86);
  }

  // Final deterministic balanced 2-line fallback scaled precisely to safeMaxWidth
  const { widths, spaceWidth } = measureWordWidths(
    ctx,
    words,
    fontSize,
    fontFamily
  );

  if (words.length <= 1) {
    const w = widths[0] ?? 1;
    if (w > safeMaxWidth) {
      fontSize = Math.max(4, fontSize * (safeMaxWidth / w));
    }
    const finalMeasure = measureWordWidths(ctx, words, fontSize, fontFamily);
    return {
      fontSize,
      lineHeight: fontSize * 1.28,
      lines: words.map((word, index) => [
        { word, index, width: finalMeasure.widths[index] ?? 0 },
      ]),
    };
  }

  let bestSplit = Math.ceil(words.length / 2);
  let bestMaxWidth = Number.POSITIVE_INFINITY;
  for (let split = 1; split < words.length; split++) {
    const w1 = sumLineWidth(widths, 0, split, spaceWidth);
    const w2 = sumLineWidth(widths, split, words.length, spaceWidth);
    const m = Math.max(w1, w2);
    if (m < bestMaxWidth) {
      bestMaxWidth = m;
      bestSplit = split;
    }
  }

  if (bestMaxWidth > safeMaxWidth && bestMaxWidth > 0) {
    fontSize = Math.max(4, fontSize * (safeMaxWidth / bestMaxWidth));
  }

  const finalMeasure = measureWordWidths(ctx, words, fontSize, fontFamily);
  return {
    fontSize,
    lineHeight: fontSize * 1.28,
    lines: [
      words.slice(0, bestSplit).map((word, idx) => ({
        word,
        index: idx,
        width: finalMeasure.widths[idx] ?? 0,
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: finalMeasure.widths[bestSplit + idx] ?? 0,
      })),
    ],
  };
}

/**
 * Pure canvas renderer for a single caption at a specific video timestamp.
 * Caller is responsible for DPR scaling and sizing the canvas to (width, height).
 */
export function renderCaption(
  ctx: CanvasRenderingContext2D,
  caption: Caption | null,
  time: number,
  style: CaptionRenderStyle,
  width: number,
  height: number
): void {
  if (!ctx || width <= 0 || height <= 0) return;

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  if (!caption || caption.words.length === 0) {
    ctx.restore();
    return;
  }

  const fontFamily = style.fontFamily ?? DEFAULT_CAPTION_FONT_FAMILY;
  const clampedFontPct = Math.max(2, Math.min(12, style.fontSizePercent));
  const baseFontSize = Math.max(12, height * (clampedFontPct / 100));
  const marginX = Math.max(14, width * 0.06);
  const marginY = Math.max(14, height * 0.05);
  const maxLineWidth = Math.max(32, width - marginX * 2);

  const maxWordScale = style.preset === "pop" ? POP_MAX_SCALE : 1;
  const layout = layoutCaptionLines(
    ctx,
    caption.words,
    maxLineWidth,
    baseFontSize,
    fontFamily,
    maxWordScale
  );

  const { fontSize, lineHeight, lines } = layout;
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const spaceWidth = ctx.measureText(" ").width;
  const totalBlockHeight = lines.length * lineHeight;
  const clampedPosPct = Math.max(5, Math.min(95, style.verticalPositionPercent));
  const desiredCenterY = height * (clampedPosPct / 100);
  const minCenterY = marginY + totalBlockHeight / 2;
  const maxCenterY = Math.max(minCenterY, height - marginY - totalBlockHeight / 2);
  const blockCenterY = Math.max(minCenterY, Math.min(maxCenterY, desiredCenterY));
  const firstLineCenterY =
    blockCenterY - totalBlockHeight / 2 + lineHeight / 2;

  const activeIndex = findActiveWordIndex(caption.words, time);
  const strokeWidth = Math.max(2.5, fontSize * 0.16);

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx]!;
    let lineWidth = 0;
    for (let i = 0; i < line.length; i++) {
      lineWidth += line[i]!.width;
      if (i > 0) lineWidth += spaceWidth;
    }

    const lineY = firstLineCenterY + lineIdx * lineHeight;
    let cursorX = width / 2 - lineWidth / 2;

    for (let i = 0; i < line.length; i++) {
      const item = line[i]!;
      const wordCenterX = cursorX + item.width / 2;
      const isActive = item.index === activeIndex;

      let fillColor = "#FFFFFF";
      let scale = 1;

      if (style.preset === "highlight" && isActive) {
        fillColor = "#FACC15";
      } else if (style.preset === "pop" && isActive) {
        fillColor = "#FACC15";
        scale = computePopScale(time - item.word.start);
      }

      ctx.save();
      ctx.translate(wordCenterX, lineY);
      if (scale !== 1) {
        ctx.scale(scale, scale);
      }

      ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
      ctx.shadowBlur = Math.max(2, fontSize * 0.14);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.max(1, fontSize * 0.06);

      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.94)";
      ctx.strokeText(item.word.text, 0, 0);

      ctx.shadowColor = "transparent";
      ctx.fillStyle = fillColor;
      ctx.fillText(item.word.text, 0, 0);

      ctx.restore();

      cursorX += item.width + spaceWidth;
    }
  }

  ctx.restore();
}
