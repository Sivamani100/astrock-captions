import {
  CAPTION_TEMPLATES_MAP,
  type CaptionAnimationMode,
  type CaptionBoxMode,
  type CaptionFontKey,
  type CaptionShadowStyle,
  type CaptionTemplate,
} from "@/config/captionTemplates";
import { findActiveWordIndex } from "@/engine/groupCaptions";
import {
  clampFontWeight,
  DEFAULT_CAPTION_FONT_FAMILY,
  getFontOpticalScale,
  SCRIPT_FONT_KEYS,
} from "@/lib/studio/fonts";
import type { Caption, CaptionStyleConfig, Word } from "@/types/caption";

export { DEFAULT_CAPTION_FONT_FAMILY };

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

type WordMetricSpec = {
  fontKey?: CaptionFontKey;
  fontFamily: string;
  fontWeight: number;
  italic: boolean;
  scaleMul: number;
  displayText: string;
  extraWidthPx: number;
};

type LayoutExtraOptions = {
  extraSpacePx?: number;
  wideWordGap?: boolean;
  perWordPadRatio?: number;
  resolveWordSpec?: (word: Word, index: number, fontSize: number) => WordMetricSpec;
  letterSpacingRatio?: number;
};

type OpticalBounds = {
  top: number;
  bottom: number;
  height: number;
  centerY: number;
};

const POP_DURATION_SECONDS = 0.12;
const POP_MAX_SCALE = 1.15;
const BOUNCE_MAX_SCALE = 1.18;

// Reusable tiny offscreen canvas for true diagonal specular shine compositing
let sharedShineCanvas: HTMLCanvasElement | null = null;
let sharedShineCtx: CanvasRenderingContext2D | null = null;

function getShineCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === "undefined") return null;
  if (!sharedShineCanvas) {
    sharedShineCanvas = document.createElement("canvas");
    sharedShineCtx = sharedShineCanvas.getContext("2d");
  }
  if (!sharedShineCanvas || !sharedShineCtx) return null;
  const w = Math.max(2, Math.ceil(width));
  const h = Math.max(2, Math.ceil(height));
  if (sharedShineCanvas.width < w) sharedShineCanvas.width = w;
  if (sharedShineCanvas.height < h) sharedShineCanvas.height = h;
  return { canvas: sharedShineCanvas, ctx: sharedShineCtx };
}

export function computePopScale(elapsedSeconds: number): number {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    return 1;
  }
  const progress = Math.min(1, elapsedSeconds / POP_DURATION_SECONDS);
  const eased = 1 - Math.pow(1 - progress, 3);
  return 1 + (POP_MAX_SCALE - 1) * eased;
}

export function resolveAnimationMode(
  rawOverride?: string,
  templateAnim: CaptionAnimationMode = "none"
): CaptionAnimationMode {
  if (!rawOverride) return templateAnim;
  const key = rawOverride.trim().toLowerCase();
  if (!key || key === "auto" || key === "default") return templateAnim;
  const mapping: Record<string, CaptionAnimationMode> = {
    none: "none",
    basic: templateAnim,
    pop: "pop",
    "color pop": "pop",
    bounce: "bounce",
    "pop bounce": "bounce",
    "slide up": "slide-up",
    "slide-up": "slide-up",
    "drift up": "slide-up",
    "slide down": "slide-down",
    "slide-down": "slide-down",
    "slide left": "slide-left",
    "slide-left": "slide-left",
    "slide right": "slide-right",
    "slide-right": "slide-right",
    fade: "fade",
    "smooth fade": "fade",
    "mixed flow": "fade",
    pulse: "pulse",
    "scale-fade": "scale-fade",
    "zoom flow": "scale-fade",
    "rotation-snap": "rotation-snap",
    "blur in": "blur-up",
    "blur focus": "blur-up",
    "blur-up": "blur-up",
    "blur-down": "blur-down",
    "by letter": "type-chars",
    "type-chars": "type-chars",
    "punch-build": "punch-build",
    "by word": templateAnim,
    altogether: "fade",
    animated: "pop",
    blended: "fade",
    "red glow": "pulse",
  };
  return mapping[key] ?? templateAnim;
}

export type AnimationState = {
  scale: number;
  offsetXRatio: number;
  offsetYRatio: number;
  alpha: number;
  rotateDeg: number;
  blurPx: number;
};

const NEUTRAL_ANIM: AnimationState = {
  scale: 1,
  offsetXRatio: 0,
  offsetYRatio: 0,
  alpha: 1,
  rotateDeg: 0,
  blurPx: 0,
};

export function computeAnimationState(
  mode: CaptionAnimationMode,
  elapsedSeconds: number
): AnimationState {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) {
    return NEUTRAL_ANIM;
  }

  switch (mode) {
    case "pop":
      return {
        ...NEUTRAL_ANIM,
        scale: computePopScale(elapsedSeconds),
      };
    case "bounce": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const spring = 1 - Math.pow(1 - p, 3);
      const overshoot = Math.sin(p * Math.PI) * 0.055;
      return {
        ...NEUTRAL_ANIM,
        scale: Math.min(BOUNCE_MAX_SCALE, 1 + 0.14 * spring + overshoot),
        offsetYRatio: -Math.sin(p * Math.PI) * 0.09,
      };
    }
    case "slide-up": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        scale: 1 + 0.04 * eased,
        offsetYRatio: (1 - eased) * 0.26,
        alpha: 0.42 + 0.58 * eased,
      };
    }
    case "slide-down": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        scale: 1 + 0.03 * eased,
        offsetYRatio: -(1 - eased) * 0.26,
        alpha: 0.42 + 0.58 * eased,
      };
    }
    case "slide-left": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        offsetXRatio: (1 - eased) * 0.28,
        alpha: 0.48 + 0.52 * eased,
      };
    }
    case "slide-right": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        offsetXRatio: -(1 - eased) * 0.28,
        alpha: 0.48 + 0.52 * eased,
      };
    }
    case "fade": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 2);
      return {
        ...NEUTRAL_ANIM,
        alpha: 0.52 + 0.48 * eased,
      };
    }
    case "scale-fade": {
      const p = Math.min(1, elapsedSeconds / 0.17);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        scale: 0.86 + 0.22 * eased,
        alpha: 0.35 + 0.65 * eased,
      };
    }
    case "rotation-snap": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        scale: 1 + 0.11 * eased,
        rotateDeg: (1 - eased) * -6.5,
      };
    }
    case "blur-up":
    case "blur-down": {
      const p = Math.min(1, elapsedSeconds / 0.19);
      const eased = 1 - Math.pow(1 - p, 2);
      const dir = mode === "blur-up" ? 1 : -1;
      return {
        ...NEUTRAL_ANIM,
        scale: 1.03,
        offsetYRatio: dir * (1 - eased) * 0.2,
        alpha: 0.38 + 0.62 * eased,
        blurPx: Math.max(0, (1 - eased) * 4.5),
      };
    }
    case "pulse": {
      const p = Math.min(1, elapsedSeconds / 0.18);
      return {
        ...NEUTRAL_ANIM,
        scale: 1 + 0.09 * Math.sin(p * Math.PI),
      };
    }
    case "punch-build": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        ...NEUTRAL_ANIM,
        scale: 0.9 + 0.25 * eased,
      };
    }
    case "type-chars":
    case "none":
    default:
      return NEUTRAL_ANIM;
  }
}

function buildFontString(
  weight: number,
  fontSize: number,
  fontFamily: string,
  italic = false,
  fontKey?: CaptionFontKey
): string {
  const safeWeight = clampFontWeight(fontKey, weight);
  return `${italic ? "italic " : ""}${safeWeight} ${fontSize}px ${fontFamily}`;
}

function formatWordText(
  word: Word,
  uppercase: boolean,
  capitalize = false
): string {
  if (uppercase) return word.text.toUpperCase();
  if (capitalize && word.text.length > 0) {
    return word.text.charAt(0).toUpperCase() + word.text.slice(1);
  }
  return word.text;
}

function setLetterSpacingSafe(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${px.toFixed(2)}px`;
  }
}

/**
 * Measures true glyph vertical bounds so pills, tags, active boxes, underlines,
 * and highlight markers align optically for every display, serif, script, and Indic font.
 */
function measureOpticalBounds(
  ctx: CanvasRenderingContext2D,
  fontSize: number,
  sample = "Hpx"
): OpticalBounds {
  const metrics = ctx.measureText(sample) as TextMetrics & {
    actualBoundingBoxAscent?: number;
    actualBoundingBoxDescent?: number;
  };
  const ascent = metrics.actualBoundingBoxAscent;
  const descent = metrics.actualBoundingBoxDescent;
  if (
    typeof ascent === "number" &&
    typeof descent === "number" &&
    Number.isFinite(ascent) &&
    Number.isFinite(descent) &&
    ascent + descent > fontSize * 0.2
  ) {
    const top = -ascent;
    const bottom = descent;
    return {
      top,
      bottom,
      height: ascent + descent,
      centerY: (top + bottom) / 2,
    };
  }
  return {
    top: -fontSize * 0.44,
    bottom: fontSize * 0.44,
    height: fontSize * 0.88,
    centerY: 0,
  };
}

function applyTransformFromAnim(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  fontSize: number,
  anim: AnimationState,
  extraRotateDeg = 0
) {
  ctx.translate(
    x + anim.offsetXRatio * fontSize,
    y + anim.offsetYRatio * fontSize
  );
  const rot = extraRotateDeg + anim.rotateDeg;
  if (rot !== 0 && typeof ctx.rotate === "function") {
    ctx.rotate((rot * Math.PI) / 180);
  }
  if (anim.scale !== 1) {
    ctx.scale(anim.scale, anim.scale);
  }
  if (anim.blurPx > 0.2 && "filter" in ctx) {
    (ctx as CanvasRenderingContext2D & { filter: string }).filter =
      `blur(${anim.blurPx.toFixed(1)}px)`;
  }
}

function applyShadowStyle(
  ctx: CanvasRenderingContext2D,
  shadowStyle: CaptionShadowStyle,
  fontSize: number,
  shadowBlurRatio: number
) {
  switch (shadowStyle) {
    case "hard": {
      ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
      ctx.shadowBlur = Math.max(1, fontSize * Math.min(0.12, shadowBlurRatio));
      ctx.shadowOffsetX = Math.max(1, fontSize * 0.032);
      ctx.shadowOffsetY = Math.max(2, fontSize * 0.082);
      break;
    }
    case "ambient": {
      const blur = Math.max(5, fontSize * Math.max(0.24, shadowBlurRatio));
      ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
      ctx.shadowBlur = blur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.max(1.5, fontSize * 0.05);
      break;
    }
    case "soft": {
      const blur = Math.max(2, fontSize * shadowBlurRatio);
      ctx.shadowColor = blur > 0 ? "rgba(0, 0, 0, 0.78)" : "transparent";
      ctx.shadowBlur = blur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = blur > 0 ? Math.max(1.5, fontSize * 0.065) : 0;
      break;
    }
    case "none":
    default: {
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      break;
    }
  }
}

function clearShadow(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function measureWordWidths(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  fontSize: number,
  fontFamily: string,
  uppercase = false,
  fontWeight = 700,
  italic = false,
  capitalize = false,
  extra?: LayoutExtraOptions
): { widths: number[]; spaceWidth: number; displayTexts: string[] } {
  if (extra?.letterSpacingRatio) {
    setLetterSpacingSafe(ctx, extra.letterSpacingRatio * fontSize);
  }
  ctx.font = buildFontString(fontWeight, fontSize, fontFamily, italic);
  const rawSpaceWidth = ctx.measureText(" ").width;
  const baseSpace = extra?.wideWordGap
    ? Math.max(rawSpaceWidth * 1.5, fontSize * 0.36)
    : rawSpaceWidth;
  const spaceWidth = baseSpace + (extra?.extraSpacePx ?? 0);

  const displayTexts: string[] = [];
  const widths: number[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i]!;
    if (extra?.resolveWordSpec) {
      const spec = extra.resolveWordSpec(word, i, fontSize);
      ctx.font = buildFontString(
        spec.fontWeight,
        fontSize * spec.scaleMul,
        spec.fontFamily,
        spec.italic,
        spec.fontKey
      );
      displayTexts.push(spec.displayText);
      const padTotal = extra.perWordPadRatio
        ? fontSize * spec.scaleMul * extra.perWordPadRatio * 2
        : 0;
      widths.push(ctx.measureText(spec.displayText).width + spec.extraWidthPx + padTotal);
    } else {
      const displayText = formatWordText(word, uppercase, capitalize);
      displayTexts.push(displayText);
      const padTotal = extra?.perWordPadRatio
        ? fontSize * extra.perWordPadRatio * 2
        : 0;
      widths.push(ctx.measureText(displayText).width + padTotal);
    }
  }

  return { widths, spaceWidth, displayTexts };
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
  displayTexts: readonly string[],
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
        displayText: displayTexts[index] ?? word.text,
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
        displayText: displayTexts[idx] ?? word.text,
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: widths[bestSplit + idx] ?? 0,
        displayText: displayTexts[bestSplit + idx] ?? word.text,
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
  italic = false,
  lineSpacingMul = 1.28,
  capitalize = false,
  extra?: LayoutExtraOptions
): CaptionLayout {
  let fontSize = Math.max(8, initialFontSize);
  const safeMaxWidth = Math.max(16, maxLineWidth / maxWordScale);

  for (let step = 0; step < 14; step++) {
    const { widths, spaceWidth, displayTexts } = measureWordWidths(
      ctx,
      words,
      fontSize,
      fontFamily,
      uppercase,
      fontWeight,
      italic,
      capitalize,
      extra
    );
    const split = splitIntoAtMostTwoLines(
      words,
      widths,
      displayTexts,
      spaceWidth,
      safeMaxWidth
    );
    if (split) {
      return {
        fontSize,
        lineHeight: fontSize * lineSpacingMul,
        lines: split,
      };
    }
    fontSize = Math.max(6, fontSize * 0.86);
  }

  const { widths, spaceWidth, displayTexts } = measureWordWidths(
    ctx,
    words,
    fontSize,
    fontFamily,
    uppercase,
    fontWeight,
    italic,
    capitalize,
    extra
  );

  if (words.length <= 1) {
    const w = widths[0] ?? 1;
    if (w > safeMaxWidth) {
      fontSize = Math.max(6, fontSize * (safeMaxWidth / w));
    }
    const shrunk = measureWordWidths(
      ctx,
      words,
      fontSize,
      fontFamily,
      uppercase,
      fontWeight,
      italic,
      capitalize,
      extra
    );
    return {
      fontSize,
      lineHeight: fontSize * lineSpacingMul,
      lines: words.map((word, index) => [
        {
          word,
          index,
          width: shrunk.widths[index] ?? 0,
          displayText: shrunk.displayTexts[index] ?? word.text,
        },
      ]),
    };
  }

  let bestSplit = 1;
  let bestMax = Number.POSITIVE_INFINITY;
  for (let split = 1; split < words.length; split++) {
    const w1 = sumLineWidth(widths, 0, split, spaceWidth);
    const w2 = sumLineWidth(widths, split, words.length, spaceWidth);
    const m = Math.max(w1, w2);
    if (m < bestMax) {
      bestMax = m;
      bestSplit = split;
    }
  }

  if (bestMax > safeMaxWidth && bestMax > 0) {
    fontSize = Math.max(6, fontSize * (safeMaxWidth / bestMax));
  }

  const finalMetrics = measureWordWidths(
    ctx,
    words,
    fontSize,
    fontFamily,
    uppercase,
    fontWeight,
    italic,
    capitalize,
    extra
  );

  return {
    fontSize,
    lineHeight: fontSize * lineSpacingMul,
    lines: [
      words.slice(0, bestSplit).map((word, idx) => ({
        word,
        index: idx,
        width: finalMetrics.widths[idx] ?? 0,
        displayText: finalMetrics.displayTexts[idx] ?? word.text,
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: finalMetrics.widths[bestSplit + idx] ?? 0,
        displayText: finalMetrics.displayTexts[bestSplit + idx] ?? word.text,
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
  const clampedR = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, clampedR);
    return;
  }
  ctx.beginPath();
  ctx.rect(x, y, w, h);
}

/**
 * Draws a tapered, animated double brush underline below the spoken word.
 */
function drawHandUnderline(
  ctx: CanvasRenderingContext2D,
  measuredW: number,
  fontSize: number,
  bottomY: number,
  color: string,
  progress: number
) {
  const p = Math.max(0.2, Math.min(1, progress));
  const half = measuredW * 0.54;
  const xStart = -half;
  const xEnd = xStart + half * 2 * p;
  const y1 = bottomY + Math.max(2, fontSize * 0.08);
  const y2 = y1 + Math.max(3, fontSize * 0.13);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.lineWidth = Math.max(2.2, fontSize * 0.088);
  ctx.beginPath();
  ctx.moveTo(xStart, y1 + fontSize * 0.02);
  if (typeof ctx.quadraticCurveTo === "function") {
    ctx.quadraticCurveTo(
      (xStart + xEnd) / 2,
      y1 - fontSize * 0.075,
      xEnd,
      y1 - fontSize * 0.02
    );
  } else {
    ctx.lineTo(xEnd, y1 - fontSize * 0.02);
  }
  ctx.stroke();

  if (p > 0.35) {
    const p2 = Math.min(1, (p - 0.35) / 0.65);
    const x2Start = -half * 0.72;
    const x2End = x2Start + half * 1.56 * p2;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = Math.max(1.5, fontSize * 0.055);
    ctx.beginPath();
    ctx.moveTo(x2Start, y2);
    if (typeof ctx.quadraticCurveTo === "function") {
      ctx.quadraticCurveTo(
        (x2Start + x2End) / 2,
        y2 + fontSize * 0.055,
        x2End,
        y2 - fontSize * 0.02
      );
    } else {
      ctx.lineTo(x2End, y2 - fontSize * 0.02);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Composites a crisp diagonal specular sheen strictly inside the glyph silhouette.
 */
function drawSpecularShine(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  fontSize: number,
  measuredW: number,
  time: number
) {
  if (measuredW < 6 || typeof ctx.createLinearGradient !== "function") return;
  const padX = Math.max(8, fontSize * 0.25);
  const padY = Math.max(8, fontSize * 0.45);
  const cw = measuredW + padX * 2;
  const ch = fontSize * 1.3 + padY * 2;
  const shineSurface = getShineCanvas(cw, ch);
  if (!shineSurface) return;

  const { canvas: sc, ctx: sctx } = shineSurface;
  const sweepPhase = (time * 0.95) % 1.4;
  if (sweepPhase > 1) return; // Brief clean pause between sweeps

  const bandWidth = Math.max(18, measuredW * 0.34);
  const sweepCenter = -bandWidth + sweepPhase * (cw + bandWidth * 2);

  sctx.save();
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.clearRect(0, 0, cw, ch);
  sctx.globalCompositeOperation = "source-over";
  sctx.font = font;
  sctx.textAlign = "center";
  sctx.textBaseline = "middle";
  sctx.fillStyle = "#FFFFFF";
  sctx.fillText(text, cw / 2, ch / 2);

  sctx.globalCompositeOperation = "source-in";
  const grad = sctx.createLinearGradient(
    sweepCenter - bandWidth,
    0,
    sweepCenter + bandWidth,
    ch * 0.65
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 0)");
  grad.addColorStop(0.5, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, cw, ch);
  sctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.78;
  if (typeof ctx.drawImage === "function") {
    ctx.drawImage(sc, 0, 0, cw, ch, -cw / 2, -ch / 2, cw, ch);
  }
  ctx.restore();
}

type ResolvedRenderConfig = {
  template: CaptionTemplate | undefined;
  resolveFontFamily: (key?: CaptionFontKey) => string;
  baseFontKey: CaptionFontKey | undefined;
  activeFontKey: CaptionFontKey | undefined;
  baseFontFamily: string;
  activeFontFamily: string;
  fontWeight: number;
  activeFontWeight: number;
  baseItalic: boolean;
  activeItalic: boolean;
  uppercase: boolean;
  capitalize: boolean;
  baseTextColor: string;
  accentColor: string;
  boxMode: CaptionBoxMode;
  animMode: CaptionAnimationMode;
  fontSize: number;
  lineSpacing: number;
  wordSpacingPx: number;
  letterSpacingEm: number;
  strokeWidthRatio: number;
  strokeColor: string;
  scriptStroke: boolean;
  useDropShadow: boolean;
  shadowStyle: CaptionShadowStyle;
  shadowBlurRatio: number;
  glowColor: string | undefined;
  glowAllWords: boolean;
  shine: boolean;
  showCursor: boolean;
  marginX: number;
  marginY: number;
  centerX: number;
  desiredCenterY: number;
  maxLineWidth: number;
  userOverrodeFont: boolean;
};

function drawStyledWordText(
  ctx: CanvasRenderingContext2D,
  text: string,
  wordFontSize: number,
  fillColor: string,
  isActive: boolean,
  cfg: ResolvedRenderConfig,
  measuredW: number,
  wordIndex: number,
  wordStart: number,
  wordEnd: number,
  time: number,
  opts?: { isScript?: boolean; overrideStrokeRatio?: number }
) {
  let renderText = text;
  let isTypingPartial = false;
  if (
    cfg.animMode === "type-chars" &&
    isActive &&
    wordEnd > wordStart &&
    text.length > 1
  ) {
    const p = Math.max(
      0.16,
      Math.min(1, (time - wordStart) / Math.max(0.08, wordEnd - wordStart))
    );
    const count = Math.max(1, Math.ceil(text.length * p));
    renderText = text.slice(0, count);
    isTypingPartial = count < text.length;
  }

  const boxMode = cfg.boxMode;
  const tpl = cfg.template;
  const bounds = measureOpticalBounds(ctx, wordFontSize, renderText || "Hpg");
  const drawW =
    renderText !== text ? ctx.measureText(renderText).width : measuredW;

  const padX = wordFontSize * (tpl?.pillPaddingXRatio ?? 0.26);
  const padY = wordFontSize * (tpl?.pillPaddingYRatio ?? 0.15);
  const radius = wordFontSize * (tpl?.pillRadiusRatio ?? 0.26);
  const boxX = -drawW / 2 - padX;
  const boxY = bounds.top - padY;
  const boxW = drawW + padX * 2;
  const boxH = bounds.height + padY * 2;

  // Per-word decorators / background cards
  const hasSecondaryPill =
    boxMode === "word-pill" && !isActive && Boolean(tpl?.secondaryBoxColor);

  if (boxMode === "paper-tags" && typeof ctx.fill === "function") {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = Math.max(6, wordFontSize * 0.22);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(2, wordFontSize * 0.085);
    ctx.fillStyle = isActive
      ? cfg.accentColor
      : tpl?.boxColor ?? "#FEF3C7";
    drawRoundedBox(ctx, boxX, boxY, boxW, boxH, radius);
    ctx.fill();
    clearShadow(ctx);
    if (typeof ctx.stroke === "function") {
      ctx.lineWidth = Math.max(1, wordFontSize * 0.032);
      ctx.strokeStyle = isActive
        ? "rgba(255, 255, 255, 0.28)"
        : tpl?.boxBorderColor ?? "rgba(255, 255, 255, 0.55)";
      ctx.stroke();
    }
    ctx.restore();
  } else if (boxMode === "per-word-glass" && typeof ctx.fill === "function") {
    ctx.save();
    ctx.shadowColor = isActive && cfg.accentColor
      ? "rgba(0, 0, 0, 0.36)"
      : "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = Math.max(5, wordFontSize * 0.2);
    ctx.shadowOffsetY = Math.max(1.5, wordFontSize * 0.06);
    if (
      !isActive &&
      typeof ctx.createLinearGradient === "function"
    ) {
      const glassGrad = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
      glassGrad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      glassGrad.addColorStop(1, tpl?.boxColor ?? "rgba(255, 255, 255, 0.09)");
      ctx.fillStyle = glassGrad;
    } else {
      ctx.fillStyle = isActive
        ? cfg.accentColor
        : tpl?.boxColor ?? "rgba(255, 255, 255, 0.14)";
    }
    drawRoundedBox(ctx, boxX, boxY, boxW, boxH, radius);
    ctx.fill();
    clearShadow(ctx);
    if (typeof ctx.stroke === "function") {
      ctx.lineWidth = Math.max(1, wordFontSize * 0.03);
      ctx.strokeStyle = isActive
        ? "rgba(255, 255, 255, 0.45)"
        : tpl?.boxBorderColor ?? "rgba(255, 255, 255, 0.32)";
      ctx.stroke();
    }
    ctx.restore();
  } else if (boxMode === "active-box" && isActive && typeof ctx.fill === "function") {
    ctx.save();
    ctx.fillStyle = tpl?.boxColor ?? "rgba(59, 130, 246, 0.24)";
    if (tpl?.boxBorderColor) {
      ctx.shadowColor = tpl.boxBorderColor;
      ctx.shadowBlur = Math.max(5, wordFontSize * 0.26);
    }
    drawRoundedBox(ctx, boxX, boxY, boxW, boxH, radius);
    ctx.fill();
    clearShadow(ctx);
    if (typeof ctx.stroke === "function") {
      ctx.lineWidth = Math.max(1.5, wordFontSize * 0.055);
      ctx.strokeStyle = tpl?.boxBorderColor ?? cfg.accentColor;
      ctx.stroke();
    }
    ctx.restore();
  } else if (
    boxMode === "word-pill" &&
    (isActive || hasSecondaryPill) &&
    typeof ctx.fill === "function"
  ) {
    ctx.save();
    ctx.fillStyle = isActive
      ? cfg.accentColor
      : tpl!.secondaryBoxColor!;
    if (isActive && cfg.glowColor) {
      ctx.shadowColor = cfg.glowColor;
      ctx.shadowBlur = Math.max(8, wordFontSize * 0.42);
    } else {
      ctx.shadowColor = "rgba(0, 0, 0, 0.36)";
      ctx.shadowBlur = Math.max(4, wordFontSize * 0.16);
      ctx.shadowOffsetY = Math.max(1.5, wordFontSize * 0.06);
    }
    drawRoundedBox(ctx, boxX, boxY, boxW, boxH, radius);
    ctx.fill();
    clearShadow(ctx);
    if (
      !isActive &&
      tpl?.secondaryBorderColor &&
      typeof ctx.stroke === "function"
    ) {
      ctx.lineWidth = Math.max(1.2, wordFontSize * 0.042);
      ctx.strokeStyle = tpl.secondaryBorderColor;
      ctx.stroke();
    }
    ctx.restore();
  } else if (boxMode === "word-strike" && isActive && typeof ctx.fill === "function") {
    const swipeP = Math.max(0.2, Math.min(1, (time - wordStart) / 0.12));
    const fullW = drawW + wordFontSize * 0.32;
    const strikeH = Math.max(wordFontSize * 0.56, bounds.height * 0.68);
    ctx.save();
    ctx.fillStyle = cfg.accentColor;
    drawRoundedBox(
      ctx,
      -drawW / 2 - wordFontSize * 0.16,
      bounds.bottom - strikeH + wordFontSize * 0.07,
      fullW * swipeP,
      strikeH,
      wordFontSize * (tpl?.pillRadiusRatio ?? 0.14)
    );
    ctx.fill();
    ctx.restore();
  } else if (boxMode === "word-underline" && isActive && typeof ctx.fill === "function") {
    const barP = Math.max(0.25, Math.min(1, (time - wordStart) / 0.12));
    const barH = Math.max(2.5, wordFontSize * 0.1);
    ctx.save();
    ctx.fillStyle = cfg.accentColor;
    drawRoundedBox(
      ctx,
      -drawW / 2,
      bounds.bottom + Math.max(2, wordFontSize * 0.08),
      drawW * barP,
      barH,
      barH / 2
    );
    ctx.fill();
    ctx.restore();
  } else if (boxMode === "hand-underline" && isActive) {
    drawHandUnderline(
      ctx,
      drawW,
      wordFontSize,
      bounds.bottom,
      cfg.accentColor,
      (time - wordStart) / 0.16
    );
  }

  const insideSolidPill =
    boxMode === "paper-tags" ||
    boxMode === "per-word-glass" ||
    hasSecondaryPill ||
    (isActive && (boxMode === "word-pill" || boxMode === "word-strike"));

  const isScriptCalligraphy = Boolean(opts?.isScript);
  const rawStrokeRatio =
    opts?.overrideStrokeRatio !== undefined
      ? opts.overrideStrokeRatio
      : isScriptCalligraphy && !cfg.scriptStroke
        ? 0
        : cfg.strokeWidthRatio;

  const strokeWidth =
    !insideSolidPill && boxMode !== "word-outline" && rawStrokeRatio > 0
      ? Math.max(2, wordFontSize * rawStrokeRatio)
      : 0;

  let effectiveFill: string | CanvasGradient = fillColor;

  if (
    tpl?.gradientColors &&
    typeof ctx.createLinearGradient === "function" &&
    boxMode !== "paper-tags" &&
    (!tpl.textGradientActiveOnly || isActive)
  ) {
    const [c1, c2] = tpl.gradientColors;
    const grad = ctx.createLinearGradient(
      -drawW / 2,
      bounds.top,
      drawW / 2,
      bounds.bottom
    );
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    effectiveFill = grad;
  }

  if (hasSecondaryPill && tpl?.secondaryTextColor) {
    effectiveFill = tpl.secondaryTextColor;
  }

  if (tpl?.multiColors && tpl.multiColors.length > 0 && isActive) {
    effectiveFill =
      tpl.multiColors[wordIndex % tpl.multiColors.length] ?? cfg.accentColor;
  }

  const shouldGlow = Boolean(
    !insideSolidPill &&
      cfg.glowColor &&
      (isActive || cfg.glowAllWords)
  );

  // Hollow outline mode: razor-crisp stroke for inactive, solid glow/fill for active
  if (boxMode === "word-outline") {
    ctx.save();
    const outlineW = Math.max(1.5, wordFontSize * (rawStrokeRatio > 0 ? rawStrokeRatio : 0.055));
    if (isActive) {
      if (cfg.useDropShadow) {
        applyShadowStyle(ctx, cfg.shadowStyle, wordFontSize, cfg.shadowBlurRatio);
      }
      ctx.lineWidth = Math.max(2, outlineW * 1.4);
      ctx.strokeStyle = cfg.strokeColor;
      ctx.strokeText(renderText, 0, 0);
      clearShadow(ctx);
      ctx.fillStyle = cfg.accentColor;
      ctx.fillText(renderText, 0, 0);
    } else {
      if (cfg.useDropShadow) {
        applyShadowStyle(ctx, "soft", wordFontSize, Math.max(0.14, cfg.shadowBlurRatio));
      }
      ctx.lineWidth = outlineW;
      ctx.strokeStyle = cfg.baseTextColor;
      ctx.strokeText(renderText, 0, 0);
      clearShadow(ctx);
    }
    ctx.restore();
    return;
  }

  ctx.save();

  // Pass 1: Outer shadow or multi-pass neon glow aura
  if (shouldGlow && cfg.glowColor) {
    ctx.shadowColor = cfg.glowColor;
    ctx.shadowBlur = Math.max(12, wordFontSize * 0.62);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = cfg.glowColor;
    ctx.fillText(renderText, 0, 0);

    ctx.shadowColor = cfg.glowColor;
    ctx.shadowBlur = Math.max(5, wordFontSize * 0.24);
    ctx.fillStyle = effectiveFill;
    ctx.fillText(renderText, 0, 0);
    clearShadow(ctx);
  } else if (!insideSolidPill && cfg.useDropShadow && cfg.shadowStyle !== "none") {
    applyShadowStyle(
      ctx,
      isScriptCalligraphy ? "ambient" : cfg.shadowStyle,
      wordFontSize,
      isScriptCalligraphy ? Math.max(0.28, cfg.shadowBlurRatio) : cfg.shadowBlurRatio
    );
  }

  // Pass 2: Clean outer stroke (shadow attaches to stroke silhouette cleanly)
  if (strokeWidth > 0) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = cfg.strokeColor;
    ctx.strokeText(renderText, 0, 0);
    clearShadow(ctx);
  }

  // Pass 3: Crisp glyph fill (called once for normal non-glow words!)
  ctx.fillStyle = effectiveFill;
  ctx.fillText(renderText, 0, 0);
  clearShadow(ctx);

  // Optional true diagonal specular sheen clipped strictly inside the glyph alpha
  if (cfg.shine && drawW > 4 && !insideSolidPill) {
    drawSpecularShine(ctx, renderText, ctx.font, wordFontSize, drawW, time);
  }

  // Optional typing cursor bar for terminal/typewriter styles
  if (cfg.showCursor && isActive) {
    const blinkOn = Math.floor(time * 2.5) % 2 === 0 || isTypingPartial;
    if (blinkOn) {
      const caretW = Math.max(2, wordFontSize * 0.085);
      const caretH = Math.max(wordFontSize * 0.72, bounds.height * 0.96);
      ctx.fillStyle = cfg.accentColor;
      ctx.fillRect(
        drawW / 2 + wordFontSize * 0.09,
        bounds.centerY - caretH / 2,
        caretW,
        caretH
      );
    }
  }

  ctx.restore();
}

/**
 * Picks a compositionally stable focal hero word index for `scale-emphasis`
 * so the layout never jumps vertically every 250 ms while someone speaks.
 */
function pickStableHeroIndex(words: readonly Word[]): number {
  if (words.length <= 1) return 0;
  if (words.length === 2) {
    return words[1]!.text.length >= words[0]!.text.length ? 1 : 0;
  }
  // Prefer an interior word (1..len-2) with the most characters for a symmetric triangle lockup
  let bestIdx = Math.floor(words.length / 2);
  let bestLen = -1;
  for (let i = 1; i < words.length - 1; i++) {
    const len = words[i]!.text.length;
    if (len > bestLen) {
      bestLen = len;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function renderScaleEmphasisLayout(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  activeIndex: number,
  time: number,
  cfg: ResolvedRenderConfig,
  height: number
) {
  const tpl = cfg.template;
  const heroIdx = pickStableHeroIndex(words);
  const topWords = words.slice(0, heroIdx);
  const heroWord = words[heroIdx]!;
  const bottomWords = words.slice(heroIdx + 1);

  const heroBaseScale = tpl?.heroScale ?? 1.66;
  const smallScale = 0.6;
  const heroUpper = Boolean(tpl?.heroUppercase || cfg.uppercase);
  const botFamily = tpl?.thirdFontKey
    ? cfg.resolveFontFamily(tpl.thirdFontKey)
    : cfg.baseFontFamily;
  const botFontKey = tpl?.thirdFontKey ?? cfg.baseFontKey;
  const botItalic = Boolean(tpl?.bottomItalic);
  const heroColor =
    tpl?.heroColorMode === "base" ? cfg.baseTextColor : cfg.accentColor;

  let baseSize = cfg.fontSize;
  const topTxt = topWords
    .map((w) => formatWordText(w, cfg.uppercase, cfg.capitalize))
    .join(" ");
  const heroTxt = formatWordText(heroWord, heroUpper, cfg.capitalize);
  const bottomTxt = bottomWords
    .map((w) => formatWordText(w, cfg.uppercase, cfg.capitalize))
    .join(" ");

  for (let step = 0; step < 12; step++) {
    setLetterSpacingSafe(ctx, cfg.letterSpacingEm * baseSize * heroBaseScale);
    ctx.font = buildFontString(
      cfg.fontWeight,
      baseSize * heroBaseScale,
      cfg.baseFontFamily,
      cfg.baseItalic,
      cfg.baseFontKey
    );
    const hw = ctx.measureText(heroTxt).width;
    setLetterSpacingSafe(ctx, 0);
    ctx.font = buildFontString(
      clampFontWeight(cfg.baseFontKey, 700),
      baseSize * smallScale,
      cfg.baseFontFamily,
      false,
      cfg.baseFontKey
    );
    const tw = topTxt ? ctx.measureText(topTxt).width : 0;
    ctx.font = buildFontString(
      clampFontWeight(botFontKey, 600),
      baseSize * smallScale,
      botFamily,
      botItalic,
      botFontKey
    );
    const bw = bottomTxt ? ctx.measureText(bottomTxt).width : 0;
    if (Math.max(hw, tw, bw) * 1.12 <= cfg.maxLineWidth) break;
    baseSize = Math.max(8, baseSize * 0.88);
  }

  const smallSize = Math.max(10, baseSize * smallScale);
  const heroSize = baseSize * heroBaseScale;
  const topGap = heroSize * 0.56 + smallSize * 0.48;
  const bottomGap = heroSize * 0.56 + smallSize * 0.48;

  const heroY = Math.max(
    cfg.marginY + heroSize * 0.58 + (topWords.length > 0 ? topGap : 0),
    Math.min(
      height - cfg.marginY - heroSize * 0.58 - (bottomWords.length > 0 ? bottomGap : 0),
      cfg.desiredCenterY
    )
  );

  const isOffset = tpl?.heroAlign === "offset";

  if (topTxt) {
    const isTopActive = activeIndex >= 0 && activeIndex < heroIdx;
    const activeW = isTopActive ? words[activeIndex]! : topWords[0]!;
    const anim = isTopActive ? computeAnimationState(cfg.animMode, time - activeW.start) : NEUTRAL_ANIM;
    ctx.save();
    setLetterSpacingSafe(ctx, cfg.letterSpacingEm * smallSize * 0.5);
    ctx.font = buildFontString(
      clampFontWeight(cfg.baseFontKey, 700),
      smallSize,
      cfg.baseFontFamily,
      false,
      cfg.baseFontKey
    );
    const xOffset = isOffset ? -Math.min(cfg.maxLineWidth * 0.14, heroSize * 0.34) : 0;
    applyTransformFromAnim(ctx, cfg.centerX + xOffset, heroY - topGap, smallSize, anim);
    ctx.globalAlpha = anim.alpha * (isTopActive ? 1 : 0.92);
    drawStyledWordText(
      ctx,
      topTxt,
      smallSize,
      isTopActive ? cfg.accentColor : cfg.baseTextColor,
      isTopActive,
      cfg,
      ctx.measureText(topTxt).width,
      0,
      topWords[0]!.start,
      topWords[topWords.length - 1]!.end,
      time
    );
    ctx.restore();
  }

  {
    const isHeroActive = activeIndex === heroIdx;
    const anim = isHeroActive
      ? computeAnimationState(cfg.animMode, time - heroWord.start)
      : NEUTRAL_ANIM;
    ctx.save();
    setLetterSpacingSafe(ctx, cfg.letterSpacingEm * heroSize);
    ctx.font = buildFontString(
      cfg.fontWeight,
      heroSize,
      cfg.baseFontFamily,
      cfg.baseItalic,
      cfg.baseFontKey
    );
    applyTransformFromAnim(ctx, cfg.centerX, heroY, heroSize, anim);
    ctx.globalAlpha = anim.alpha;
    drawStyledWordText(
      ctx,
      heroTxt,
      heroSize,
      heroColor,
      isHeroActive || activeIndex < 0,
      cfg,
      ctx.measureText(heroTxt).width,
      heroIdx,
      heroWord.start,
      heroWord.end,
      time
    );
    ctx.restore();
  }

  if (bottomTxt) {
    const isBotActive = activeIndex > heroIdx;
    const activeW = isBotActive ? words[activeIndex]! : bottomWords[0]!;
    const anim = isBotActive ? computeAnimationState(cfg.animMode, time - activeW.start) : NEUTRAL_ANIM;
    ctx.save();
    ctx.font = buildFontString(
      clampFontWeight(botFontKey, 600),
      smallSize,
      botFamily,
      botItalic,
      botFontKey
    );
    const xOffset = isOffset ? Math.min(cfg.maxLineWidth * 0.14, heroSize * 0.34) : 0;
    applyTransformFromAnim(ctx, cfg.centerX + xOffset, heroY + bottomGap, smallSize, anim);
    ctx.globalAlpha = anim.alpha * (isBotActive ? 1 : 0.92);
    drawStyledWordText(
      ctx,
      bottomTxt,
      smallSize,
      isBotActive ? cfg.accentColor : tpl?.kickerColor ?? cfg.baseTextColor,
      isBotActive,
      cfg,
      ctx.measureText(bottomTxt).width,
      heroIdx + 1,
      bottomWords[0]!.start,
      bottomWords[bottomWords.length - 1]!.end,
      time
    );
    ctx.restore();
  }
}

function renderTrioLockupLayout(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  activeIndex: number,
  time: number,
  cfg: ResolvedRenderConfig,
  height: number
) {
  const tpl = cfg.template;
  const heroIdx = 1;
  const topWords = words.slice(0, heroIdx);
  const heroWord = words[heroIdx]!;
  const bottomWords = words.slice(heroIdx + 1);

  const heroIsScript = Boolean(tpl?.heroScript);
  const heroFontKey = heroIsScript ? cfg.activeFontKey : cfg.baseFontKey;
  const heroFamily = heroIsScript ? cfg.activeFontFamily : cfg.baseFontFamily;
  const heroWeight = clampFontWeight(
    heroFontKey,
    heroIsScript ? cfg.activeFontWeight : cfg.fontWeight
  );
  const topFontKey = heroIsScript ? cfg.baseFontKey : cfg.activeFontKey;
  const topFamily = heroIsScript ? cfg.baseFontFamily : cfg.activeFontFamily;
  const topWeight = clampFontWeight(
    topFontKey,
    heroIsScript ? (tpl?.topBold ? 700 : cfg.fontWeight) : cfg.activeFontWeight
  );
  const bottomFontKey = tpl?.thirdFontKey ?? cfg.baseFontKey;
  const bottomFamily = tpl?.thirdFontKey
    ? cfg.resolveFontFamily(tpl.thirdFontKey)
    : cfg.baseFontFamily;
  const bottomWeight = clampFontWeight(bottomFontKey, 600);

  const topTxt = topWords.map((w) => w.text).join(" ");
  const heroTxt = formatWordText(
    heroWord,
    Boolean(tpl?.heroUppercase || cfg.uppercase),
    heroIsScript
  );
  const botTxt = bottomWords
    .map((w) => formatWordText(w, Boolean(tpl?.bottomTracked), false))
    .join(" ");

  const heroMul = tpl?.heroScale ?? (heroIsScript ? 1.84 : 1.5);
  let baseSize = cfg.fontSize;

  for (let step = 0; step < 14; step++) {
    const heroSz = baseSize * heroMul;
    const subSz = Math.max(10, baseSize * 0.56);
    const topSz = subSz * (heroIsScript ? 1.05 : 1.32);

    ctx.font = buildFontString(heroWeight, heroSz, heroFamily, cfg.baseItalic && !heroIsScript, heroFontKey);
    const hw = ctx.measureText(heroTxt).width;
    ctx.font = buildFontString(topWeight, topSz, topFamily, !heroIsScript, topFontKey);
    const tw = topTxt ? ctx.measureText(topTxt).width : 0;
    ctx.font = buildFontString(bottomWeight, subSz, bottomFamily, Boolean(tpl?.bottomItalic), bottomFontKey);
    if (tpl?.bottomTracked) setLetterSpacingSafe(ctx, subSz * 0.14);
    const bw = botTxt ? ctx.measureText(botTxt).width : 0;
    setLetterSpacingSafe(ctx, 0);

    if (Math.max(hw, tw, bw) * 1.1 <= cfg.maxLineWidth) break;
    baseSize = Math.max(8, baseSize * 0.88);
  }

  const heroSize = baseSize * heroMul;
  const subSize = Math.max(10, baseSize * 0.56);
  const topSize = subSize * (heroIsScript ? 1.05 : 1.32);
  const topOffset = heroSize * (heroIsScript ? 0.54 : 0.52) + topSize * 0.36;
  const botOffset = heroSize * (heroIsScript ? 0.54 : 0.52) + subSize * 0.44;

  const centerY = Math.max(
    cfg.marginY + topOffset + topSize * 0.5,
    Math.min(height - cfg.marginY - botOffset - subSize * 0.5, cfg.desiredCenterY)
  );

  // Center Hero
  const heroActive = activeIndex === heroIdx;
  const heroAnim = heroActive
    ? computeAnimationState(cfg.animMode, time - heroWord.start)
    : NEUTRAL_ANIM;
  ctx.save();
  ctx.font = buildFontString(heroWeight, heroSize, heroFamily, cfg.baseItalic && !heroIsScript, heroFontKey);
  applyTransformFromAnim(ctx, cfg.centerX, centerY, heroSize, heroAnim);
  ctx.globalAlpha = heroAnim.alpha;
  drawStyledWordText(
    ctx,
    heroTxt,
    heroSize,
    heroActive && tpl?.heroColorMode !== "base" ? cfg.accentColor : cfg.baseTextColor,
    heroActive,
    cfg,
    ctx.measureText(heroTxt).width,
    heroIdx,
    heroWord.start,
    heroWord.end,
    time,
    { isScript: heroIsScript || Boolean(heroFontKey && SCRIPT_FONT_KEYS.has(heroFontKey)) }
  );
  ctx.restore();

  // Top Script / Serif accent overlapping gracefully
  if (topTxt) {
    const topActive = activeIndex === 0;
    const topAnim = topActive
      ? computeAnimationState(cfg.animMode, time - topWords[0]!.start)
      : NEUTRAL_ANIM;
    ctx.save();
    ctx.font = buildFontString(topWeight, topSize, topFamily, !heroIsScript, topFontKey);
    const shiftX = Math.min(cfg.maxLineWidth * 0.14, heroSize * 0.22);
    applyTransformFromAnim(
      ctx,
      cfg.centerX - shiftX,
      centerY - topOffset,
      topSize,
      topAnim,
      heroIsScript ? 0 : -2.5
    );
    ctx.globalAlpha = topAnim.alpha;
    drawStyledWordText(
      ctx,
      topTxt,
      topSize,
      tpl?.scriptColor ?? "#FFFFFF",
      topActive,
      cfg,
      ctx.measureText(topTxt).width,
      0,
      topWords[0]!.start,
      topWords[topWords.length - 1]!.end,
      time,
      { isScript: !heroIsScript && Boolean(topFontKey && SCRIPT_FONT_KEYS.has(topFontKey)) }
    );
    ctx.restore();
  }

  // Bottom small tracked kicker
  if (botTxt) {
    const botActive = activeIndex > heroIdx;
    const botAnim = botActive
      ? computeAnimationState(cfg.animMode, time - words[activeIndex]!.start)
      : NEUTRAL_ANIM;
    ctx.save();
    ctx.font = buildFontString(bottomWeight, subSize, bottomFamily, Boolean(tpl?.bottomItalic), bottomFontKey);
    if (tpl?.bottomTracked) setLetterSpacingSafe(ctx, subSize * 0.14);
    const shiftX = tpl?.bottomTracked ? 0 : Math.min(cfg.maxLineWidth * 0.12, heroSize * 0.24);
    applyTransformFromAnim(ctx, cfg.centerX + shiftX, centerY + botOffset, subSize, botAnim);
    ctx.globalAlpha = botAnim.alpha * (botActive ? 1 : 0.9);
    drawStyledWordText(
      ctx,
      botTxt,
      subSize,
      botActive ? cfg.accentColor : tpl?.kickerColor ?? "#E2E8F0",
      botActive,
      cfg,
      ctx.measureText(botTxt).width,
      heroIdx + 1,
      bottomWords[0]!.start,
      bottomWords[bottomWords.length - 1]!.end,
      time
    );
    setLetterSpacingSafe(ctx, 0);
    ctx.restore();
  }
}

function renderStairsLayout(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  activeIndex: number,
  time: number,
  cfg: ResolvedRenderConfig,
  height: number
) {
  const displayWords = words.slice(0, 4);
  const count = displayWords.length;
  const tpl = cfg.template;
  const growSteps = tpl?.boxMode === "none" && cfg.strokeWidthRatio >= 0.1;

  let baseSize = Math.max(11, cfg.fontSize * 0.9);
  // Fit widest step inside maxLineWidth first
  for (let step = 0; step < 10; step++) {
    let maxW = 0;
    for (let i = 0; i < count; i++) {
      const w = displayWords[i]!;
      const scaleBoost = growSteps ? 0.84 + i * 0.16 : 0.96 + i * 0.06;
      const isAlt = Boolean(tpl?.alternateFonts && i % 2 === 1);
      const fk = isAlt ? cfg.activeFontKey : cfg.baseFontKey;
      const ff = isAlt ? cfg.activeFontFamily : cfg.baseFontFamily;
      const fw = clampFontWeight(fk, isAlt ? cfg.activeFontWeight : cfg.fontWeight);
      const fi = isAlt ? cfg.activeItalic : cfg.baseItalic;
      ctx.font = buildFontString(fw, baseSize * scaleBoost, ff, fi, fk);
      const txt = formatWordText(w, cfg.uppercase, cfg.capitalize);
      maxW = Math.max(maxW, ctx.measureText(txt).width);
    }
    if (maxW * 1.1 <= cfg.maxLineWidth) break;
    baseSize = Math.max(8, baseSize * 0.88);
  }

  const sizes = displayWords.map(
    (_, i) => baseSize * (growSteps ? 0.84 + i * 0.16 : 0.96 + i * 0.06)
  );
  const totalH = sizes.reduce((sum, sz) => sum + sz * 1.06, 0);
  let cursorY = Math.max(
    cfg.marginY + sizes[0]! * 0.5,
    Math.min(height - cfg.marginY - totalH + sizes[0]! * 0.5, cfg.desiredCenterY - totalH / 2 + sizes[0]! * 0.5)
  );

  for (let i = 0; i < count; i++) {
    const w = displayWords[i]!;
    const frac = count > 1 ? i / (count - 1) - 0.5 : 0;
    const isAlt = Boolean(tpl?.alternateFonts && i % 2 === 1);
    const fk = isAlt ? cfg.activeFontKey : cfg.baseFontKey;
    const ff = isAlt ? cfg.activeFontFamily : cfg.baseFontFamily;
    const fw = clampFontWeight(fk, isAlt ? cfg.activeFontWeight : cfg.fontWeight);
    const fi = isAlt ? cfg.activeItalic : cfg.baseItalic;
    const fontSize = sizes[i]!;
    const text = formatWordText(w, cfg.uppercase, cfg.capitalize);
    const isActive = i === activeIndex;
    const anim = isActive ? computeAnimationState(cfg.animMode, time - w.start) : NEUTRAL_ANIM;

    ctx.save();
    setLetterSpacingSafe(ctx, cfg.letterSpacingEm * fontSize);
    ctx.font = buildFontString(fw, fontSize, ff, fi, fk);
    const wWidth = ctx.measureText(text).width;
    const halfW = (wWidth * 1.12) / 2;
    const desiredX = cfg.centerX + frac * Math.min(cfg.maxLineWidth * 0.52, baseSize * 3.8);
    const clampedX = Math.max(
      cfg.centerX - cfg.maxLineWidth / 2 + halfW,
      Math.min(cfg.centerX + cfg.maxLineWidth / 2 - halfW, desiredX)
    );

    applyTransformFromAnim(ctx, clampedX, cursorY, fontSize, anim);
    ctx.globalAlpha = anim.alpha;
    drawStyledWordText(
      ctx,
      text,
      fontSize,
      isActive ? cfg.accentColor : cfg.baseTextColor,
      isActive,
      cfg,
      wWidth,
      i,
      w.start,
      w.end,
      time
    );
    ctx.restore();

    if (i < count - 1) {
      cursorY += (fontSize + sizes[i + 1]!) * 0.54;
    }
  }
}

function renderScatterLayout(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  activeIndex: number,
  time: number,
  cfg: ResolvedRenderConfig,
  height: number
) {
  const count = Math.min(words.length, 4);
  const baseSize = Math.max(12, cfg.fontSize * 0.92);
  const centerY = Math.max(
    cfg.marginY + baseSize * 1.45,
    Math.min(height - cfg.marginY - baseSize * 1.45, cfg.desiredCenterY)
  );
  const spreadX = Math.min(cfg.maxLineWidth * 0.25, baseSize * 2.55);
  const slots = [
    { dx: -spreadX, yMul: -0.62, rot: -4.5 },
    { dx: spreadX * 0.92, yMul: -0.44, rot: 3.5 },
    { dx: -spreadX * 0.72, yMul: 0.64, rot: 2.8 },
    { dx: spreadX * 0.84, yMul: 0.68, rot: -3.5 },
  ];

  for (let i = 0; i < count; i++) {
    const w = words[i]!;
    const slot = slots[i]!;
    const isActive = i === activeIndex;
    const fontSize = isActive ? baseSize * 1.18 : baseSize * 0.95;
    const txt = formatWordText(w, cfg.uppercase, cfg.capitalize);
    const anim = isActive ? computeAnimationState(cfg.animMode, time - w.start) : NEUTRAL_ANIM;

    ctx.save();
    ctx.font = buildFontString(
      cfg.fontWeight,
      fontSize,
      cfg.baseFontFamily,
      cfg.baseItalic,
      cfg.baseFontKey
    );
    const wWidth = ctx.measureText(txt).width;
    const halfW = (wWidth * 1.12) / 2;
    const rawX = cfg.centerX + slot.dx;
    const safeX = Math.max(
      cfg.centerX - cfg.maxLineWidth / 2 + halfW,
      Math.min(cfg.centerX + cfg.maxLineWidth / 2 - halfW, rawX)
    );

    applyTransformFromAnim(
      ctx,
      safeX,
      centerY + slot.yMul * baseSize * 1.05,
      fontSize,
      anim,
      slot.rot
    );
    ctx.globalAlpha = anim.alpha;
    drawStyledWordText(
      ctx,
      txt,
      fontSize,
      isActive ? cfg.accentColor : cfg.baseTextColor,
      isActive,
      cfg,
      wWidth,
      i,
      w.start,
      w.end,
      time
    );
    ctx.restore();
  }
}

function renderStackedOverlap(
  ctx: CanvasRenderingContext2D,
  caption: Caption,
  activeIndex: number,
  time: number,
  cfg: ResolvedRenderConfig,
  height: number
) {
  const tpl = cfg.template;
  const isScriptBottom = tpl?.stackMode === "script-bottom-center";
  const splitAt =
    caption.words.length >= 3 ? Math.floor(caption.words.length / 2) : 1;

  // Keep reading order strictly top-to-bottom for ALL stack modes!
  const firstWords = caption.words.slice(0, splitAt);
  const secondWords = caption.words.slice(splitAt);
  const scriptWords = isScriptBottom ? secondWords : firstWords;
  const anchorWords = isScriptBottom ? firstWords : secondWords;
  const scriptStartIdx = isScriptBottom ? splitAt : 0;
  const anchorStartIdx = isScriptBottom ? 0 : splitAt;

  const scriptFontFamily = cfg.activeFontFamily;
  const scriptFontKey = cfg.activeFontKey;
  const scriptFontWeight = clampFontWeight(scriptFontKey, cfg.activeFontWeight);
  const anchorFontFamily = cfg.baseFontFamily;
  const anchorFontKey = cfg.baseFontKey;
  const anchorFontWeight = clampFontWeight(anchorFontKey, cfg.fontWeight);
  const scriptScaleBoost = getFontOpticalScale(scriptFontKey);

  let stackSize = cfg.fontSize;
  const scriptRawText = scriptWords.map((w) => w.text).join(" ");
  const anchorRawText = anchorWords
    .map((w) => formatWordText(w, cfg.uppercase, cfg.capitalize))
    .join(" ");

  for (let step = 0; step < 12; step++) {
    ctx.font = buildFontString(
      scriptFontWeight,
      stackSize * scriptScaleBoost,
      scriptFontFamily,
      false,
      scriptFontKey
    );
    const sw = ctx.measureText(scriptRawText).width;
    setLetterSpacingSafe(ctx, cfg.letterSpacingEm * stackSize);
    ctx.font = buildFontString(
      anchorFontWeight,
      stackSize,
      anchorFontFamily,
      cfg.baseItalic,
      anchorFontKey
    );
    const aw = ctx.measureText(anchorRawText).width;
    setLetterSpacingSafe(ctx, 0);
    if (Math.max(sw, aw) * 1.08 <= cfg.maxLineWidth) break;
    stackSize = Math.max(8, stackSize * 0.88);
  }

  const scriptSize = stackSize * scriptScaleBoost;
  const overlapGap = isScriptBottom
    ? stackSize * 0.88 + scriptSize * 0.08
    : stackSize * 0.9 + scriptSize * 0.12;
  const anchorY = isScriptBottom
    ? Math.max(
        cfg.marginY + stackSize * 0.6,
        Math.min(
          height - cfg.marginY - stackSize * 0.55 - overlapGap,
          cfg.desiredCenterY - overlapGap * 0.42
        )
      )
    : Math.max(
        cfg.marginY + stackSize * 0.6 + overlapGap,
        Math.min(height - cfg.marginY - stackSize * 0.55, cfg.desiredCenterY + stackSize * 0.34)
      );
  const scriptY = isScriptBottom ? anchorY + overlapGap : anchorY - overlapGap;

  // Draw display anchor words FIRST (underneath script flourishes)
  setLetterSpacingSafe(ctx, cfg.letterSpacingEm * stackSize);
  ctx.font = buildFontString(
    anchorFontWeight,
    stackSize,
    anchorFontFamily,
    cfg.baseItalic,
    anchorFontKey
  );
  const aSpace =
    ctx.measureText(" ").width +
    (cfg.strokeWidthRatio > 0 ? stackSize * cfg.strokeWidthRatio * 0.55 : 0);
  const aWidths = anchorWords.map((w) =>
    ctx.measureText(formatWordText(w, cfg.uppercase, cfg.capitalize)).width
  );
  const aTotalW =
    aWidths.reduce((s, w) => s + w, 0) + Math.max(0, anchorWords.length - 1) * aSpace;
  let ax = cfg.centerX - aTotalW / 2;

  for (let i = 0; i < anchorWords.length; i++) {
    const w = anchorWords[i]!;
    const globalIdx = anchorStartIdx + i;
    const isSpoken = globalIdx === activeIndex;
    const txt = formatWordText(w, cfg.uppercase, cfg.capitalize);
    const wordAnim = isSpoken
      ? computeAnimationState(cfg.animMode, time - w.start)
      : NEUTRAL_ANIM;

    ctx.save();
    applyTransformFromAnim(ctx, ax + aWidths[i]! / 2, anchorY, stackSize, wordAnim);
    ctx.globalAlpha = wordAnim.alpha;
    drawStyledWordText(
      ctx,
      txt,
      stackSize,
      isSpoken ? cfg.accentColor : cfg.baseTextColor,
      isSpoken,
      cfg,
      aWidths[i]!,
      globalIdx,
      w.start,
      w.end,
      time
    );
    ctx.restore();
    ax += aWidths[i]! + aSpace;
  }
  setLetterSpacingSafe(ctx, 0);

  // Draw silky tilted calligraphy signature script overlapping cleanly on top
  ctx.font = buildFontString(
    scriptFontWeight,
    scriptSize,
    scriptFontFamily,
    false,
    scriptFontKey
  );
  const sSpace = Math.max(ctx.measureText(" ").width * 1.4, scriptSize * 0.22);
  const sWidths = scriptWords.map((w) => ctx.measureText(w.text).width);
  const sTotalW =
    sWidths.reduce((s, w) => s + w, 0) + Math.max(0, scriptWords.length - 1) * sSpace;

  const anchorShiftX =
    tpl?.stackMode === "script-top-left"
      ? -Math.min(cfg.maxLineWidth * 0.16, aTotalW * 0.24)
      : 0;

  ctx.save();
  ctx.translate(cfg.centerX + anchorShiftX, scriptY);
  if (typeof ctx.rotate === "function") {
    ctx.rotate((-3.5 * Math.PI) / 180);
  }
  let sx = -sTotalW / 2;
  for (let i = 0; i < scriptWords.length; i++) {
    const w = scriptWords[i]!;
    const globalIdx = scriptStartIdx + i;
    const isSpoken = globalIdx === activeIndex;
    const wordAnim = isSpoken
      ? computeAnimationState(cfg.animMode, time - w.start)
      : NEUTRAL_ANIM;

    ctx.save();
    applyTransformFromAnim(ctx, sx + sWidths[i]! / 2, 0, scriptSize, wordAnim);
    ctx.globalAlpha = wordAnim.alpha;
    // Keep delicate script bright and readable — never flatten to thick black stroke
    drawStyledWordText(
      ctx,
      w.text,
      scriptSize,
      tpl?.scriptColor ?? "#FFFFFF",
      isSpoken,
      cfg,
      sWidths[i]!,
      globalIdx,
      w.start,
      w.end,
      time,
      { isScript: true, overrideStrokeRatio: cfg.scriptStroke ? 0.045 : 0 }
    );
    ctx.restore();
    sx += sWidths[i]! + sSpace;
  }
  ctx.restore();
}

/**
 * Pure deterministic canvas renderer supporting all 120 curated creator presets
 * plus full custom typography, optical alignment, multi-pass neon glow, and specular shine.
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

  const userFontKey = style.fontKey as CaptionFontKey | undefined;
  const baseFontKey = userFontKey ?? template?.fontKey;
  const activeFontKey = userFontKey ?? template?.activeFontKey ?? template?.fontKey;

  const baseFontFamily = baseFontKey
    ? resolveFontFamily(baseFontKey)
    : fallbackFamily;

  const activeFontFamily = activeFontKey
    ? resolveFontFamily(activeFontKey)
    : baseFontFamily;

  const fontWeight = clampFontWeight(
    baseFontKey,
    style.fontWeight ?? template?.fontWeight ?? 700
  );
  const activeFontWeight = clampFontWeight(
    activeFontKey,
    style.fontWeight ?? template?.activeFontWeight ?? fontWeight
  );
  const baseItalic = style.italic ?? Boolean(template?.italic);
  const activeItalic = style.italic ?? template?.activeItalic ?? baseItalic;

  const uppercase =
    style.uppercase ??
    template?.uppercase ??
    (style.preset === "bold-upper" ? true : false);
  const capitalize = style.capitalize ?? Boolean(template?.capitalize);

  const baseTextColor = style.textColor ?? template?.textColor ?? "#FFFFFF";
  const resolvedAccent =
    style.highlightColor ??
    template?.highlightColor ??
    (style.preset === "sky-accent"
      ? "#38BDF8"
      : !template && style.preset === "karaoke-pill"
        ? "#22C55E"
        : "#FACC15");

  const boxMode: CaptionBoxMode = template
    ? template.boxMode
    : style.preset === "pill-box"
      ? "caption-pill"
      : style.preset === "karaoke-pill"
        ? "word-pill"
        : "none";

  const animMode = resolveAnimationMode(
    style.animationOverride,
    template
      ? template.animation
      : style.preset === "pop" ||
          style.preset === "bold-upper" ||
          style.preset === "sky-accent"
        ? "pop"
        : "none"
  );

  const clampedFontPct = Math.max(2, Math.min(14, style.fontSizePercent));
  const baseFontSize = Math.max(12, height * (clampedFontPct / 100));
  const marginX = Math.max(14, width * 0.06);
  const marginY = Math.max(14, height * 0.05);
  const maxLineWidth = Math.max(32, width - marginX * 2);

  const clampedHOffset = Math.max(-30, Math.min(30, style.horizontalOffsetPercent ?? 0));
  const centerX = width / 2 + width * (clampedHOffset / 100);
  const clampedPosPct = Math.max(5, Math.min(95, style.verticalPositionPercent));
  const desiredCenterY = height * (clampedPosPct / 100);

  const lineSpacing =
    style.lineSpacing ??
    template?.lineSpacing ??
    (boxMode === "paper-tags" ||
    boxMode === "per-word-glass" ||
    (boxMode === "word-pill" && template?.secondaryBoxColor)
      ? 1.42
      : 1.28);
  const wordSpacingPx = style.wordSpacingPx ?? 0;
  const letterSpacingEm = style.letterSpacingEm ?? template?.letterSpacingEm ?? 0;

  const defaultStrokeRatio =
    template?.strokeWidthRatio !== undefined
      ? template.strokeWidthRatio
      : style.preset === "soft-shadow"
        ? 0
        : style.preset === "bold-upper"
          ? 0.16
          : 0.13;
  const strokeWidthRatio =
    style.stroke === false
      ? 0
      : style.strokeWidthRatio ??
        (style.stroke === true
          ? Math.max(0.12, defaultStrokeRatio)
          : defaultStrokeRatio);

  const shadowStyle: CaptionShadowStyle =
    style.dropShadow === false
      ? "none"
      : template?.shadowStyle ??
        (style.preset === "soft-shadow"
          ? "ambient"
          : style.preset === "bold-upper"
            ? "hard"
            : "soft");

  const useDropShadow = style.dropShadow ?? shadowStyle !== "none";
  const shadowBlurRatio =
    template?.shadowBlurRatio !== undefined ? template.shadowBlurRatio : 0.18;
  const glowColor =
    style.glow === false
      ? undefined
      : template?.glowColor ?? (style.glow === true ? resolvedAccent : undefined);

  const cfg: ResolvedRenderConfig = {
    template,
    resolveFontFamily,
    baseFontKey,
    activeFontKey,
    baseFontFamily,
    activeFontFamily,
    fontWeight,
    activeFontWeight,
    baseItalic,
    activeItalic,
    uppercase,
    capitalize,
    baseTextColor,
    accentColor: resolvedAccent,
    boxMode,
    animMode,
    fontSize: baseFontSize,
    lineSpacing,
    wordSpacingPx,
    letterSpacingEm,
    strokeWidthRatio,
    strokeColor: style.strokeColor ?? template?.strokeColor ?? "rgba(0, 0, 0, 0.94)",
    scriptStroke: Boolean(template?.scriptStroke),
    useDropShadow,
    shadowStyle,
    shadowBlurRatio,
    glowColor,
    glowAllWords: Boolean(template?.glowAllWords),
    shine: Boolean(style.shine ?? template?.shine),
    showCursor: Boolean(template?.showCursor),
    marginX,
    marginY,
    centerX,
    desiredCenterY,
    maxLineWidth,
    userOverrodeFont: Boolean(style.fontKey),
  };

  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;

  const activeIndex = findActiveWordIndex(caption.words, time);

  // Dispatch rich multi-tier layouts cleanly when applicable
  if (template?.layoutVariant === "stacked-overlap" && caption.words.length >= 2) {
    renderStackedOverlap(ctx, caption, activeIndex, time, cfg, height);
    ctx.restore();
    return;
  }

  if (template?.layoutVariant === "scale-emphasis" && caption.words.length >= 2) {
    renderScaleEmphasisLayout(ctx, caption.words, activeIndex, time, cfg, height);
    ctx.restore();
    return;
  }

  if (template?.layoutVariant === "trio-lockup" && caption.words.length >= 3) {
    renderTrioLockupLayout(ctx, caption.words, activeIndex, time, cfg, height);
    ctx.restore();
    return;
  }

  if (template?.layoutVariant === "stairs" && caption.words.length >= 2) {
    renderStairsLayout(ctx, caption.words, activeIndex, time, cfg, height);
    ctx.restore();
    return;
  }

  if (template?.layoutVariant === "scatter" && caption.words.length >= 3) {
    renderScatterLayout(ctx, caption.words, activeIndex, time, cfg, height);
    ctx.restore();
    return;
  }

  // Standard 1–2 line inline & editorial-split renderer with unified per-word measurement
  const hasScaleAnim =
    animMode === "pop" || animMode === "bounce" || animMode === "punch-build";
  const maxWordScale =
    animMode === "bounce" ? BOUNCE_MAX_SCALE : hasScaleAnim ? POP_MAX_SCALE : 1;

  const hasPerWordPill =
    boxMode === "per-word-glass" ||
    boxMode === "paper-tags" ||
    boxMode === "word-pill" ||
    boxMode === "active-box";
  const perWordPadRatio =
    boxMode === "per-word-glass" || boxMode === "paper-tags"
      ? template?.pillPaddingXRatio ?? 0.26
      : boxMode === "word-pill" && template?.secondaryBoxColor
        ? template.pillPaddingXRatio ?? 0.26
        : 0;

  const getWordSpec = (word: Word, index: number, currentFontSize: number): WordMetricSpec => {
    const isActive = index === activeIndex;
    const useAltFont = Boolean(
      !cfg.userOverrodeFont &&
        ((isActive && (template?.activeFontKey || template?.activeItalic !== undefined)) ||
          (template?.alternateFonts && index % 2 === 1))
    );
    const fk = useAltFont ? template?.activeFontKey ?? baseFontKey : baseFontKey;
    const ff = useAltFont && fk ? resolveFontFamily(fk) : baseFontFamily;
    const fw = clampFontWeight(
      fk,
      useAltFont ? template?.activeFontWeight ?? fontWeight : fontWeight
    );
    const fi = useAltFont ? template?.activeItalic ?? baseItalic : baseItalic;
    const scaleMul = useAltFont
      ? getFontOpticalScale(fk)
      : fk === "bebas"
        ? 1.12
        : fk === "barlow-condensed"
          ? 1.1
          : fk === "cormorant"
            ? 1.14
            : fk === "unbounded"
              ? 0.92
              : fk === "instrument-serif"
                ? 1.08
                : 1;
    const extraWidthPx =
      boxMode === "word-pill" && isActive && !template?.secondaryBoxColor
        ? currentFontSize * (template?.pillPaddingXRatio ?? 0.26) * 1.4
        : boxMode === "word-strike" && isActive
          ? currentFontSize * 0.36
          : fk && SCRIPT_FONT_KEYS.has(fk)
            ? currentFontSize * 0.22
            : 0;
    return {
      fontKey: fk,
      fontFamily: ff,
      fontWeight: fw,
      italic: fi,
      scaleMul,
      displayText: formatWordText(word, uppercase, capitalize),
      extraWidthPx,
    };
  };

  const extraSpaceBase =
    (strokeWidthRatio > 0 ? baseFontSize * strokeWidthRatio * 0.55 : 0) +
    (hasScaleAnim ? baseFontSize * 0.08 : 0) +
    (hasPerWordPill && perWordPadRatio === 0 ? baseFontSize * 0.1 : 0) +
    wordSpacingPx;

  const rawLayout = layoutCaptionLines(
    ctx,
    caption.words,
    maxLineWidth,
    baseFontSize,
    baseFontFamily,
    maxWordScale,
    uppercase,
    fontWeight,
    baseItalic,
    lineSpacing,
    capitalize,
    {
      extraSpacePx: extraSpaceBase,
      wideWordGap: Boolean(template?.wideWordGap || boxMode === "per-word-glass" || boxMode === "paper-tags"),
      perWordPadRatio,
      letterSpacingRatio: letterSpacingEm,
      resolveWordSpec: getWordSpec,
    }
  );

  // Ensure editorial-split preserves its signature 2-tier typographic lockup even on short phrases
  const layout: CaptionLayout =
    template?.layoutVariant === "editorial-split" &&
    rawLayout.lines.length === 1 &&
    rawLayout.lines[0]!.length >= 2
      ? {
          ...rawLayout,
          lines: [
            rawLayout.lines[0]!.slice(
              0,
              rawLayout.lines[0]!.length <= 3
                ? rawLayout.lines[0]!.length - 1
                : Math.ceil(rawLayout.lines[0]!.length / 2)
            ),
            rawLayout.lines[0]!.slice(
              rawLayout.lines[0]!.length <= 3
                ? rawLayout.lines[0]!.length - 1
                : Math.ceil(rawLayout.lines[0]!.length / 2)
            ),
          ],
        }
      : rawLayout;

  const { fontSize, lineHeight, lines } = layout;
  const letterSpacingPx = letterSpacingEm * fontSize;
  if (letterSpacingPx !== 0) setLetterSpacingSafe(ctx, letterSpacingPx);

  ctx.font = buildFontString(fontWeight, fontSize, baseFontFamily, baseItalic, baseFontKey);
  const rawSpaceWidth = ctx.measureText(" ").width;
  const strokeGapBoost = strokeWidthRatio > 0 ? fontSize * strokeWidthRatio * 0.55 : 0;
  const baseSpace =
    template?.wideWordGap || boxMode === "per-word-glass" || boxMode === "paper-tags"
      ? Math.max(rawSpaceWidth * 1.5, fontSize * 0.36)
      : rawSpaceWidth;
  const spaceWidth =
    baseSpace +
    strokeGapBoost +
    (hasScaleAnim ? fontSize * 0.08 : 0) +
    (hasPerWordPill && perWordPadRatio === 0 ? fontSize * 0.1 : 0) +
    wordSpacingPx;

  const totalBlockHeight = lines.length * lineHeight;
  const minCenterY = marginY + totalBlockHeight / 2;
  const maxCenterY = Math.max(minCenterY, height - marginY - totalBlockHeight / 2);
  const blockCenterY = Math.max(minCenterY, Math.min(maxCenterY, desiredCenterY));
  const firstLineCenterY = blockCenterY - totalBlockHeight / 2 + lineHeight / 2;

  // Caption-wide background boxes ("caption-pill" | "caption-strip")
  if (
    (boxMode === "caption-pill" || boxMode === "caption-strip") &&
    typeof ctx.fill === "function"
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
    const padX = fontSize * 0.62;
    const padY = fontSize * (boxMode === "caption-strip" ? 0.24 : 0.3);
    const radius =
      fontSize *
      (template?.pillRadiusRatio ?? (boxMode === "caption-strip" ? 0.18 : 0.44));
    ctx.save();
    if (useDropShadow) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.38)";
      ctx.shadowBlur = Math.max(8, fontSize * 0.32);
      ctx.shadowOffsetY = Math.max(2, fontSize * 0.1);
    }
    ctx.fillStyle = template?.boxColor ?? "rgba(8, 10, 16, 0.82)";
    drawRoundedBox(
      ctx,
      centerX - maxW / 2 - padX,
      blockCenterY - totalBlockHeight / 2 - padY,
      maxW + padX * 2,
      totalBlockHeight + padY * 2,
      radius
    );
    ctx.fill();
    clearShadow(ctx);
    if (template?.boxBorderColor && typeof ctx.stroke === "function") {
      ctx.lineWidth = Math.max(1, fontSize * 0.032);
      ctx.strokeStyle = template.boxBorderColor;
      ctx.stroke();
    }
    ctx.restore();
  }

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx]!;
    let lineWidth = 0;
    for (let i = 0; i < line.length; i++) {
      lineWidth += line[i]!.width;
      if (i > 0) lineWidth += spaceWidth;
    }

    const lineY = firstLineCenterY + lineIdx * lineHeight;
    let cursorX = centerX - lineWidth / 2;

    for (let i = 0; i < line.length; i++) {
      const item = line[i]!;
      if (template?.sequentialReveal && item.word.start > time + 0.05) {
        cursorX += item.width + spaceWidth;
        continue;
      }

      const wordCenterX = cursorX + item.width / 2;
      const isActive = item.index === activeIndex;

      let fillColor = baseTextColor;
      if (isActive) {
        if (boxMode === "word-pill" || boxMode === "word-strike") {
          fillColor =
            template?.activeTextColor ??
            (style.preset === "karaoke-pill" ? "#0B0D0F" : "#0B0B0B");
        } else if (
          boxMode === "per-word-glass" ||
          boxMode === "active-box" ||
          boxMode === "paper-tags"
        ) {
          fillColor = template?.activeTextColor ?? "#FFFFFF";
        } else if (boxMode === "word-underline" || boxMode === "hand-underline") {
          fillColor = template?.activeTextColor ?? resolvedAccent;
        } else if (style.preset !== "clean" && (template || style.preset !== "soft-shadow")) {
          fillColor = resolvedAccent;
        }
      }

      const anim = isActive
        ? computeAnimationState(animMode, time - item.word.start)
        : NEUTRAL_ANIM;

      const isEditorialSecondLine =
        template?.layoutVariant === "editorial-split" && lineIdx === 1;
      const spec = getWordSpec(item.word, item.index, fontSize);
      const effectiveFontKey = isEditorialSecondLine
        ? template?.activeFontKey ?? spec.fontKey
        : spec.fontKey;
      const wordFontSize = isEditorialSecondLine
        ? fontSize * Math.max(1, getFontOpticalScale(effectiveFontKey) * 0.92)
        : fontSize * spec.scaleMul;
      const wordWeight = clampFontWeight(
        effectiveFontKey,
        isEditorialSecondLine ? template?.activeFontWeight ?? spec.fontWeight : spec.fontWeight
      );
      const wordItalic = isEditorialSecondLine
        ? template?.activeItalic ?? spec.italic
        : spec.italic;
      const wordFamily =
        isEditorialSecondLine && effectiveFontKey
          ? resolveFontFamily(effectiveFontKey)
          : spec.fontFamily;

      const wordFont = buildFontString(
        wordWeight,
        wordFontSize,
        wordFamily,
        wordItalic,
        effectiveFontKey
      );
      const lineText = isEditorialSecondLine
        ? item.displayText.toUpperCase()
        : item.displayText;

      ctx.save();
      ctx.font = wordFont;
      const measuredW = ctx.measureText(lineText).width;
      const dimAlpha =
        !isActive && template?.dimInactiveAlpha !== undefined
          ? template.dimInactiveAlpha
          : 1;
      ctx.globalAlpha = anim.alpha * dimAlpha;

      const tiltDeg = template?.tiltAlternating
        ? item.index % 2 === 0
          ? -2.6
          : 2.4
        : 0;

      applyTransformFromAnim(ctx, wordCenterX, lineY, wordFontSize, anim, tiltDeg);

      drawStyledWordText(
        ctx,
        lineText,
        wordFontSize,
        fillColor,
        isActive,
        cfg,
        measuredW,
        item.index,
        item.word.start,
        item.word.end,
        time,
        {
          isScript: Boolean(
            effectiveFontKey && SCRIPT_FONT_KEYS.has(effectiveFontKey)
          ),
        }
      );

      ctx.restore();
      cursorX += item.width + spaceWidth;
    }
  }

  setLetterSpacingSafe(ctx, 0);
  ctx.restore();
}
