import {
  CAPTION_TEMPLATES_MAP,
  type CaptionAnimationMode,
  type CaptionBoxMode,
  type CaptionFontKey,
} from "@/config/captionTemplates";
import { findActiveWordIndex } from "@/engine/groupCaptions";
import type { Caption, CaptionStyleConfig, Word } from "@/types/caption";

export const DEFAULT_CAPTION_FONT_FAMILY =
  '"Noto Sans", "Noto Sans Telugu", "Noto Sans Devanagari", "Noto Sans Tamil", system-ui, sans-serif';

export type CaptionRenderStyle = CaptionStyleConfig & {
  fontFamily?: string;
  fontFamilies?: Partial<Record<CaptionFontKey, string>>;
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
const BOUNCE_MAX_SCALE = 1.18;

export function computePopScale(elapsedSeconds: number): number {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    return 1;
  }
  const progress = Math.min(1, elapsedSeconds / POP_DURATION_SECONDS);
  const eased = 1 - Math.pow(1 - progress, 3);
  return 1 + (POP_MAX_SCALE - 1) * eased;
}

export function computeAnimationState(
  mode: CaptionAnimationMode,
  elapsedSeconds: number
): { scale: number; offsetYRatio: number; alpha: number } {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) {
    return { scale: 1, offsetYRatio: 0, alpha: 1 };
  }

  switch (mode) {
    case "pop":
      return {
        scale: computePopScale(elapsedSeconds),
        offsetYRatio: 0,
        alpha: 1,
      };
    case "bounce": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      // Slight overshoot peaking at 1.21 and settling crisply to 1.16
      const overshoot = Math.sin(p * Math.PI) * 0.05;
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + (0.16 * eased + overshoot),
        offsetYRatio: 0,
        alpha: 1,
      };
    }
    case "slide-up": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + 0.04 * eased,
        offsetYRatio: (1 - eased) * 0.22,
        alpha: 0.72 + 0.28 * eased,
      };
    }
    case "fade": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      return {
        scale: 1,
        offsetYRatio: 0,
        alpha: 0.55 + 0.45 * p,
      };
    }
    case "pulse": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      return {
        scale: 1 + 0.08 * Math.sin(p * Math.PI),
        offsetYRatio: 0,
        alpha: 1,
      };
    }
    case "none":
    default:
      return { scale: 1, offsetYRatio: 0, alpha: 1 };
  }
}

function buildFontString(
  weight: number,
  fontSize: number,
  fontFamily: string,
  italic = false
): string {
  return `${italic ? "italic " : ""}${weight} ${fontSize}px ${fontFamily}`;
}

function getWordText(word: Word, uppercase: boolean): string {
  return uppercase ? word.text.toUpperCase() : word.text;
}

function measureWordWidths(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  fontSize: number,
  fontFamily: string,
  uppercase = false,
  fontWeight = 700,
  italic = false
): { widths: number[]; spaceWidth: number } {
  ctx.font = buildFontString(fontWeight, fontSize, fontFamily, italic);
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
  uppercase = false,
  fontWeight = 700,
  italic = false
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
      uppercase,
      fontWeight,
      italic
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
    uppercase,
    fontWeight,
    italic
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
      uppercase,
      fontWeight,
      italic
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
    uppercase,
    fontWeight,
    italic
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
 * Pure canvas renderer supporting legacy presets as well as the 68-template catalog.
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

  const template = style.templateId
    ? CAPTION_TEMPLATES_MAP.get(style.templateId)
    : undefined;

  const fallbackFamily = style.fontFamily ?? DEFAULT_CAPTION_FONT_FAMILY;
  const resolveFontFamily = (key?: CaptionFontKey): string => {
    if (key && style.fontFamilies?.[key]) {
      return style.fontFamilies[key]!;
    }
    return fallbackFamily;
  };

  const baseFontFamily = template
    ? resolveFontFamily(template.fontKey)
    : fallbackFamily;
  const activeFontFamily = template?.activeFontKey
    ? resolveFontFamily(template.activeFontKey)
    : baseFontFamily;

  const fontWeight = style.fontWeight ?? template?.fontWeight ?? 700;
  const activeFontWeight =
    style.fontWeight ?? template?.activeFontWeight ?? fontWeight;
  const baseItalic = style.italic ?? Boolean(template?.italic);
  const activeItalic =
    style.italic ?? template?.activeItalic ?? baseItalic;

  const uppercase =
    style.uppercase ??
    template?.uppercase ??
    (style.preset === "bold-upper" ? true : false);

  const baseTextColor = style.textColor ?? template?.textColor ?? "#FFFFFF";
  const accentColor =
    style.highlightColor ??
    template?.highlightColor ??
    (style.preset === "sky-accent" ? "#38BDF8" : "#FACC15");

  const boxMode: CaptionBoxMode = template
    ? template.boxMode
    : style.preset === "pill-box"
      ? "caption-pill"
      : style.preset === "karaoke-pill"
        ? "word-pill"
        : "none";

  const animMode: CaptionAnimationMode = template
    ? template.animation
    : style.preset === "pop" ||
        style.preset === "bold-upper" ||
        style.preset === "sky-accent"
      ? "pop"
      : "none";

  const clampedFontPct = Math.max(2, Math.min(12, style.fontSizePercent));
  const baseFontSize = Math.max(12, height * (clampedFontPct / 100));
  const marginX = Math.max(14, width * 0.06);
  const marginY = Math.max(14, height * 0.05);
  const maxLineWidth = Math.max(32, width - marginX * 2);

  const hasScaleAnim = animMode === "pop" || animMode === "bounce";
  const extraPaddingScale = boxMode === "per-word-glass" ? 1.12 : 1;
  const maxWordScale =
    (animMode === "bounce" ? BOUNCE_MAX_SCALE : hasScaleAnim ? POP_MAX_SCALE : 1) *
    extraPaddingScale;

  const layout = layoutCaptionLines(
    ctx,
    caption.words,
    maxLineWidth,
    baseFontSize,
    baseFontFamily,
    maxWordScale,
    uppercase,
    fontWeight,
    baseItalic
  );

  const { fontSize, lineHeight, lines } = layout;
  ctx.font = buildFontString(fontWeight, fontSize, baseFontFamily, baseItalic);
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const rawSpaceWidth = ctx.measureText(" ").width;
  const spaceWidth =
    boxMode === "per-word-glass"
      ? Math.max(rawSpaceWidth * 1.45, fontSize * 0.36)
      : rawSpaceWidth;

  const totalBlockHeight = lines.length * lineHeight;
  const clampedPosPct = Math.max(5, Math.min(95, style.verticalPositionPercent));
  const desiredCenterY = height * (clampedPosPct / 100);
  const minCenterY = marginY + totalBlockHeight / 2;
  const maxCenterY = Math.max(minCenterY, height - marginY - totalBlockHeight / 2);
  const blockCenterY = Math.max(minCenterY, Math.min(maxCenterY, desiredCenterY));
  const firstLineCenterY =
    blockCenterY - totalBlockHeight / 2 + lineHeight / 2;

  const activeIndex = findActiveWordIndex(caption.words, time);
  const strokeRatio =
    template?.strokeWidthRatio !== undefined
      ? template.strokeWidthRatio
      : style.preset === "soft-shadow"
        ? 0
        : style.preset === "bold-upper"
          ? 0.2
          : 0.16;
  const strokeWidth = strokeRatio > 0 ? Math.max(2, fontSize * strokeRatio) : 0;

  // Caption-wide background boxes ("caption-pill" | "caption-strip")
  if (
    (boxMode === "caption-pill" || boxMode === "caption-strip") &&
    typeof ctx.fillRect === "function"
  ) {
    let maxW = 0;
    for (const line of lines) {
      let lw = 0;
      for (let i = 0; i < line.length; i++) {
        lw += line[i]!.width;
        if (i > 0) lw += spaceWidth;
      }
      if (lw > maxW) maxW = lw;
    }
    const padX = fontSize * 0.58;
    const padY = fontSize * (boxMode === "caption-strip" ? 0.24 : 0.3);
    const radius = boxMode === "caption-strip" ? fontSize * 0.18 : fontSize * 0.44;
    ctx.fillStyle = template?.boxColor ?? "rgba(8, 10, 16, 0.78)";
    drawRoundedBox(
      ctx,
      width / 2 - maxW / 2 - padX,
      blockCenterY - totalBlockHeight / 2 - padY,
      maxW + padX * 2,
      totalBlockHeight + padY * 2,
      radius
    );
    ctx.fill();
  }

  // Stacked Overlapping Signature Script + Bold Display Mode (e.g. "Trending / Subtitle")
  if (
    template?.layoutVariant === "stacked-overlap" &&
    caption.words.length >= 2
  ) {
    const splitAt = caption.words.length >= 3 ? Math.floor(caption.words.length / 2) : 1;
    const topWords = caption.words.slice(0, splitAt);
    const bottomWords = caption.words.slice(splitAt);

    const topFontFamily = resolveFontFamily(template.activeFontKey ?? "alex-brush");
    const topFontWeight = template.activeFontWeight ?? 400;
    const bottomFontFamily = baseFontFamily;
    const topScaleBoost =
      template.activeFontKey === "alex-brush" ||
      template.activeFontKey === "allura" ||
      template.activeFontKey === "great-vibes"
        ? 1.42
        : 1.24;

    // Fit stacked lines cleanly inside maxLineWidth
    let stackSize = fontSize;
    const topRawText = topWords.map((w) => w.text).join(" ");
    const bottomRawText = bottomWords
      .map((w) => getWordText(w, uppercase))
      .join(" ");

    for (let step = 0; step < 12; step++) {
      ctx.font = buildFontString(topFontWeight, stackSize * topScaleBoost, topFontFamily, false);
      const tw = ctx.measureText(topRawText).width;
      ctx.font = buildFontString(fontWeight, stackSize, bottomFontFamily, baseItalic);
      const bw = ctx.measureText(bottomRawText).width;
      if (Math.max(tw, bw) * 1.06 <= maxLineWidth) break;
      stackSize = Math.max(8, stackSize * 0.88);
    }

    const bottomY = Math.min(
      height - marginY - stackSize * 0.5,
      Math.max(marginY + stackSize * 1.5, desiredCenterY + stackSize * 0.25)
    );
    const topY = bottomY - stackSize * 0.68;

    // 1. Draw heavy display bottom anchor words
    ctx.font = buildFontString(fontWeight, stackSize, bottomFontFamily, baseItalic);
    const bSpace = ctx.measureText(" ").width;
    const bWidths = bottomWords.map((w) =>
      ctx.measureText(getWordText(w, uppercase)).width
    );
    const bTotalW =
      bWidths.reduce((s, w) => s + w, 0) +
      Math.max(0, bottomWords.length - 1) * bSpace;
    let bx = width / 2 - bTotalW / 2;

    for (let i = 0; i < bottomWords.length; i++) {
      const w = bottomWords[i]!;
      const globalIdx = splitAt + i;
      const isSpoken = globalIdx === activeIndex;
      const txt = getWordText(w, uppercase);
      const wordAnim = isSpoken
        ? computeAnimationState(animMode, time - w.start)
        : { scale: 1, offsetYRatio: 0, alpha: 1 };

      ctx.save();
      ctx.translate(bx + bWidths[i]! / 2, bottomY);
      if (wordAnim.scale !== 1) ctx.scale(wordAnim.scale, wordAnim.scale);
      ctx.globalAlpha = wordAnim.alpha;
      ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
      ctx.shadowBlur = Math.max(3, stackSize * 0.16);
      if (strokeWidth > 0) {
        ctx.lineWidth = Math.max(2, stackSize * 0.14);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.88)";
        ctx.strokeText(txt, 0, 0);
      }
      ctx.fillStyle = isSpoken ? accentColor : baseTextColor;
      ctx.fillText(txt, 0, 0);
      ctx.restore();
      bx += bWidths[i]! + bSpace;
    }

    // 2. Draw flowing tilted calligraphy overlap script right above/across Line 2
    const topSize = stackSize * topScaleBoost;
    ctx.font = buildFontString(topFontWeight, topSize, topFontFamily, false);
    const tSpace = ctx.measureText(" ").width;
    const tWidths = topWords.map((w) => ctx.measureText(w.text).width);
    const tTotalW =
      tWidths.reduce((s, w) => s + w, 0) +
      Math.max(0, topWords.length - 1) * tSpace;

    ctx.save();
    ctx.translate(width / 2, topY);
    if (typeof ctx.rotate === "function") {
      ctx.rotate((-3.5 * Math.PI) / 180);
    }
    let tx = -tTotalW / 2;
    for (let i = 0; i < topWords.length; i++) {
      const w = topWords[i]!;
      const isSpoken = i === activeIndex;
      const wordAnim = isSpoken
        ? computeAnimationState(animMode, time - w.start)
        : { scale: 1, offsetYRatio: 0, alpha: 1 };

      ctx.save();
      ctx.translate(tx + tWidths[i]! / 2, 0);
      if (wordAnim.scale !== 1) ctx.scale(wordAnim.scale, wordAnim.scale);
      ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
      ctx.shadowBlur = Math.max(4, topSize * 0.18);
      ctx.lineWidth = Math.max(1.5, topSize * 0.06);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
      ctx.strokeText(w.text, 0, 0);
      ctx.fillStyle = isSpoken
        ? accentColor
        : template.scriptColor ?? "#FFFFFF";
      ctx.fillText(w.text, 0, 0);
      ctx.restore();
      tx += tWidths[i]! + tSpace;
    }
    ctx.restore();

    ctx.restore();
    return;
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
      if (isActive) {
        if (boxMode === "word-pill" || boxMode === "word-strike") {
          fillColor =
            template?.activeTextColor ??
            (style.preset === "karaoke-pill" ? "#0B0D0F" : "#0B0B0B");
        } else if (boxMode === "per-word-glass") {
          fillColor = template?.activeTextColor ?? "#FFFFFF";
        } else if (boxMode === "word-underline") {
          fillColor = template?.activeTextColor ?? accentColor;
        } else if (style.preset !== "clean" && (template || style.preset !== "soft-shadow")) {
          fillColor = accentColor;
        }
      }

      const anim = isActive
        ? computeAnimationState(animMode, time - item.word.start)
        : { scale: 1, offsetYRatio: 0, alpha: 1 };

      // Adjust font size slightly if contrast script / calligraphy font
      const useAltFont = Boolean(
        isActive && (template?.activeFontKey || template?.activeItalic !== undefined)
      );
      const effectiveFontKey = useAltFont
        ? template?.activeFontKey
        : template?.fontKey;
      const scriptScaleBoost =
        effectiveFontKey === "alex-brush" ||
        effectiveFontKey === "allura" ||
        effectiveFontKey === "great-vibes"
          ? 1.32
          : effectiveFontKey === "dancing-script" || effectiveFontKey === "caveat"
            ? 1.18
            : effectiveFontKey === "instrument-serif"
              ? 1.12
              : 1;
      const wordFontSize =
        useAltFont || template?.layoutVariant !== "stacked-overlap"
          ? fontSize * scriptScaleBoost
          : fontSize;

      const wordFont = buildFontString(
        isActive ? activeFontWeight : fontWeight,
        wordFontSize,
        isActive ? activeFontFamily : baseFontFamily,
        isActive ? activeItalic : baseItalic
      );

      ctx.save();
      ctx.font = wordFont;
      const measuredW = useAltFont ? ctx.measureText(item.displayText).width : item.width;
      ctx.globalAlpha = anim.alpha;
      ctx.translate(wordCenterX, lineY + anim.offsetYRatio * fontSize);
      if (anim.scale !== 1) {
        ctx.scale(anim.scale, anim.scale);
      }

      // Per-word chip/pill/strike/underline decorations
      if (boxMode === "per-word-glass" && typeof ctx.fill === "function") {
        const chipPadX = fontSize * 0.24;
        const chipPadY = fontSize * 0.14;
        ctx.fillStyle = isActive
          ? accentColor
          : template?.boxColor ?? "rgba(12, 14, 20, 0.72)";
        drawRoundedBox(
          ctx,
          -measuredW / 2 - chipPadX,
          -fontSize * 0.56 - chipPadY * 0.5,
          measuredW + chipPadX * 2,
          fontSize * 1.12 + chipPadY,
          fontSize * 0.26
        );
        ctx.fill();
      } else if (
        boxMode === "word-pill" &&
        isActive &&
        typeof ctx.fill === "function"
      ) {
        const pillPadX = fontSize * 0.24;
        const pillPadY = fontSize * 0.16;
        const legacyKaraokeGreen =
          !template && style.preset === "karaoke-pill" && accentColor === "#FACC15";
        ctx.fillStyle = legacyKaraokeGreen ? "#22C55E" : accentColor;
        if (template?.glowColor) {
          ctx.shadowColor = template.glowColor;
          ctx.shadowBlur = fontSize * 0.45;
        }
        drawRoundedBox(
          ctx,
          -measuredW / 2 - pillPadX,
          -fontSize * 0.56 - pillPadY * 0.5,
          measuredW + pillPadX * 2,
          fontSize * 1.12 + pillPadY,
          fontSize * 0.28
        );
        ctx.fill();
        ctx.shadowColor = "transparent";
      } else if (
        boxMode === "word-strike" &&
        isActive &&
        typeof ctx.fill === "function"
      ) {
        const padX = fontSize * 0.16;
        ctx.fillStyle = accentColor;
        drawRoundedBox(
          ctx,
          -measuredW / 2 - padX,
          -fontSize * 0.15,
          measuredW + padX * 2,
          fontSize * 0.62,
          fontSize * 0.14
        );
        ctx.fill();
      } else if (
        boxMode === "word-underline" &&
        isActive &&
        typeof ctx.fill === "function"
      ) {
        ctx.fillStyle = accentColor;
        drawRoundedBox(
          ctx,
          -measuredW / 2,
          fontSize * 0.46,
          measuredW,
          Math.max(2.5, fontSize * 0.11),
          fontSize * 0.05
        );
        ctx.fill();
      }

      // Shadow, glow & outline stroke when not sitting inside solid word pill
      const insideSolidPill =
        (isActive && (boxMode === "word-pill" || boxMode === "word-strike")) ||
        boxMode === "per-word-glass";

      if (!insideSolidPill) {
        if (isActive && template?.glowColor) {
          ctx.shadowColor = template.glowColor;
          ctx.shadowBlur = Math.max(6, fontSize * 0.42);
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else {
          const shadowBlur =
            template?.shadowBlurRatio !== undefined
              ? fontSize * template.shadowBlurRatio
              : Math.max(2, fontSize * 0.16);
          ctx.shadowColor = shadowBlur > 0 ? "rgba(0, 0, 0, 0.72)" : "transparent";
          ctx.shadowBlur = shadowBlur;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = shadowBlur > 0 ? Math.max(1, fontSize * 0.06) : 0;
        }

        if (strokeWidth > 0) {
          ctx.lineWidth = strokeWidth;
          ctx.strokeStyle = template?.strokeColor ?? "rgba(0, 0, 0, 0.94)";
          ctx.strokeText(item.displayText, 0, 0);
        }
      }

      if (!(isActive && template?.glowColor && !insideSolidPill)) {
        ctx.shadowColor = "transparent";
      }
      ctx.fillStyle = fillColor;
      ctx.fillText(item.displayText, 0, 0);

      ctx.restore();

      cursorX += item.width + spaceWidth;
    }
  }

  ctx.restore();
}
