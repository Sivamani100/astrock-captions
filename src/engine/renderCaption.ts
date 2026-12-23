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
  displayText: string;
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

function getWordText(word: Word, uppercase: boolean): string {
  return uppercase ? word.text.toUpperCase() : word.text;
}

function measureWordWidths(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  fontSize: number,
  fontFamily: string,
  uppercase = false
): { widths: number[]; spaceWidth: number } {
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  const spaceWidth = ctx.measureText(" ").width;
  const widths = words.map(
    (w) => ctx.measureText(getWordText(w, uppercase)).width
  );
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
  maxLineWidth: number,
  uppercase = false
): PositionedWord[][] | null {
  if (words.length === 0) return [];

  const singleLineWidth = sumLineWidth(widths, 0, words.length, spaceWidth);
  if (singleLineWidth <= maxLineWidth) {
    return [
      words.map((word, index) => ({
        word,
        index,
        width: widths[index] ?? 0,
        displayText: getWordText(word, uppercase),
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
        displayText: getWordText(word, uppercase),
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: widths[bestSplit + idx] ?? 0,
        displayText: getWordText(word, uppercase),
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
  maxWordScale = 1,
  uppercase = false
): CaptionLayout {
  let fontSize = Math.max(8, initialFontSize);
  const safeMaxWidth = Math.max(16, maxLineWidth / maxWordScale);

  // Shrink font size until all words fit inside at most 2 lines within safeMaxWidth
  for (let step = 0; step < 14; step++) {
    const { widths, spaceWidth } = measureWordWidths(
      ctx,
      words,
      fontSize,
      fontFamily,
      uppercase
    );
    const split = splitIntoAtMostTwoLines(
      words,
      widths,
      spaceWidth,
      safeMaxWidth,
      uppercase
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
    fontFamily,
    uppercase
  );

  if (words.length <= 1) {
    const w = widths[0] ?? 1;
    if (w > safeMaxWidth) {
      fontSize = Math.max(4, fontSize * (safeMaxWidth / w));
    }
    const finalMeasure = measureWordWidths(
      ctx,
      words,
      fontSize,
      fontFamily,
      uppercase
    );
    return {
      fontSize,
      lineHeight: fontSize * 1.28,
      lines: words.map((word, index) => [
        {
          word,
          index,
          width: finalMeasure.widths[index] ?? 0,
          displayText: getWordText(word, uppercase),
        },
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

  const finalMeasure = measureWordWidths(
    ctx,
    words,
    fontSize,
    fontFamily,
    uppercase
  );
  return {
    fontSize,
    lineHeight: fontSize * 1.28,
    lines: [
      words.slice(0, bestSplit).map((word, idx) => ({
        word,
        index: idx,
        width: finalMeasure.widths[idx] ?? 0,
        displayText: getWordText(word, uppercase),
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: finalMeasure.widths[bestSplit + idx] ?? 0,
        displayText: getWordText(word, uppercase),
      })),
    ],
  };
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.rect(x, y, w, h);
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

  if (style.captionsVisible === false || !caption || caption.words.length === 0) {
    ctx.restore();
    return;
  }

  const fontFamily = style.fontFamily ?? DEFAULT_CAPTION_FONT_FAMILY;
  const uppercase =
    style.uppercase ?? (style.preset === "bold-upper" ? true : false);
  const baseTextColor = style.textColor ?? "#FFFFFF";
  const accentColor =
    style.highlightColor ??
    (style.preset === "sky-accent" ? "#38BDF8" : "#FACC15");

  const clampedFontPct = Math.max(2, Math.min(12, style.fontSizePercent));
  const baseFontSize = Math.max(12, height * (clampedFontPct / 100));
  const marginX = Math.max(14, width * 0.06);
  const marginY = Math.max(14, height * 0.05);
  const maxLineWidth = Math.max(32, width - marginX * 2);

  const hasPop =
    style.preset === "pop" ||
    style.preset === "bold-upper" ||
    style.preset === "sky-accent";
  const maxWordScale = hasPop ? POP_MAX_SCALE : 1;

  const layout = layoutCaptionLines(
    ctx,
    caption.words,
    maxLineWidth,
    baseFontSize,
    fontFamily,
    maxWordScale,
    uppercase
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
  const strokeWidth =
    style.preset === "soft-shadow"
      ? 0
      : Math.max(2.5, fontSize * (style.preset === "bold-upper" ? 0.2 : 0.16));

  if (style.preset === "pill-box" && typeof ctx.fillRect === "function") {
    let maxW = 0;
    for (const line of lines) {
      let lw = 0;
      for (let i = 0; i < line.length; i++) {
        lw += line[i]!.width;
        if (i > 0) lw += spaceWidth;
      }
      if (lw > maxW) maxW = lw;
    }
    const padX = fontSize * 0.55;
    const padY = fontSize * 0.28;
    ctx.fillStyle = "rgba(8, 10, 16, 0.78)";
    drawRoundedBox(
      ctx,
      width / 2 - maxW / 2 - padX,
      blockCenterY - totalBlockHeight / 2 - padY,
      maxW + padX * 2,
      totalBlockHeight + padY * 2,
      fontSize * 0.42
    );
    ctx.fill();
  }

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

      let fillColor = baseTextColor;
      let scale = 1;

      if (style.preset === "karaoke-pill" && isActive) {
        fillColor = "#0B0D0F";
      } else if (style.preset !== "clean" && style.preset !== "soft-shadow" && isActive) {
        fillColor = accentColor;
      }

      if (hasPop && isActive) {
        scale = computePopScale(time - item.word.start);
      }

      ctx.save();
      ctx.translate(wordCenterX, lineY);
      if (scale !== 1) {
        ctx.scale(scale, scale);
      }

      if (style.preset === "karaoke-pill" && isActive && typeof ctx.fill === "function") {
        const pillPadX = fontSize * 0.24;
        const pillPadY = fontSize * 0.16;
        ctx.fillStyle = accentColor === "#FACC15" ? "#22C55E" : accentColor;
        drawRoundedBox(
          ctx,
          -item.width / 2 - pillPadX,
          -fontSize * 0.56 - pillPadY * 0.5,
          item.width + pillPadX * 2,
          fontSize * 1.12 + pillPadY,
          fontSize * 0.28
        );
        ctx.fill();
      } else {
        ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
        ctx.shadowBlur = Math.max(2, fontSize * 0.16);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = Math.max(1, fontSize * 0.06);

        if (strokeWidth > 0) {
          ctx.lineWidth = strokeWidth;
          ctx.strokeStyle = "rgba(0, 0, 0, 0.94)";
          ctx.strokeText(item.displayText, 0, 0);
        }
      }

      ctx.shadowColor = "transparent";
      ctx.fillStyle = fillColor;
      ctx.fillText(item.displayText, 0, 0);

      ctx.restore();

      cursorX += item.width + spaceWidth;
    }
  }

  ctx.restore();
}
