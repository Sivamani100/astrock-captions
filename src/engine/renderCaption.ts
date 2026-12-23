import {
  CAPTION_TEMPLATES_MAP,
  type CaptionAnimationMode,
  type CaptionBoxMode,
  type CaptionFontKey,
  type CaptionTemplate,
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

export function computeAnimationState(
  mode: CaptionAnimationMode,
  elapsedSeconds: number
): {
  scale: number;
  offsetXRatio: number;
  offsetYRatio: number;
  alpha: number;
  rotateDeg: number;
  blurPx: number;
} {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) {
    return {
      scale: 1,
      offsetXRatio: 0,
      offsetYRatio: 0,
      alpha: 1,
      rotateDeg: 0,
      blurPx: 0,
    };
  }

  switch (mode) {
    case "pop":
      return {
        scale: computePopScale(elapsedSeconds),
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 1,
        rotateDeg: 0,
        blurPx: 0,
      };
    case "bounce": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      const overshoot = Math.sin(p * Math.PI) * 0.05;
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + (0.16 * eased + overshoot),
        offsetXRatio: 0,
        offsetYRatio: -Math.sin(p * Math.PI) * 0.08,
        alpha: 1,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "slide-up": {
      const p = Math.min(1, elapsedSeconds / 0.15);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + 0.04 * eased,
        offsetXRatio: 0,
        offsetYRatio: (1 - eased) * 0.28,
        alpha: 0.45 + 0.55 * eased,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "slide-down": {
      const p = Math.min(1, elapsedSeconds / 0.15);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + 0.03 * eased,
        offsetXRatio: 0,
        offsetYRatio: -(1 - eased) * 0.28,
        alpha: 0.45 + 0.55 * eased,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "slide-left": {
      const p = Math.min(1, elapsedSeconds / 0.15);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1,
        offsetXRatio: (1 - eased) * 0.3,
        offsetYRatio: 0,
        alpha: 0.5 + 0.5 * eased,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "slide-right": {
      const p = Math.min(1, elapsedSeconds / 0.15);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1,
        offsetXRatio: -(1 - eased) * 0.3,
        offsetYRatio: 0,
        alpha: 0.5 + 0.5 * eased,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "fade": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      return {
        scale: 1,
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 0.5 + 0.5 * p,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "scale-fade": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 0.84 + 0.26 * eased,
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 0.35 + 0.65 * eased,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "rotation-snap": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + 0.12 * eased,
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 1,
        rotateDeg: (1 - eased) * -5.5,
        blurPx: 0,
      };
    }
    case "blur-up":
    case "blur-down": {
      const p = Math.min(1, elapsedSeconds / 0.18);
      const eased = 1 - Math.pow(1 - p, 2);
      const dir = mode === "blur-up" ? 1 : -1;
      return {
        scale: 1.02,
        offsetXRatio: 0,
        offsetYRatio: dir * (1 - eased) * 0.2,
        alpha: 0.4 + 0.6 * eased,
        rotateDeg: 0,
        blurPx: Math.max(0, (1 - eased) * 4.5),
      };
    }
    case "pulse": {
      const p = Math.min(1, elapsedSeconds / 0.16);
      return {
        scale: 1 + 0.08 * Math.sin(p * Math.PI),
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 1,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "punch-build": {
      const p = Math.min(1, elapsedSeconds / 0.14);
      const eased = 1 - Math.pow(1 - p, 3);
      return {
        scale: 1 + 0.16 * eased,
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 1,
        rotateDeg: 0,
        blurPx: 0,
      };
    }
    case "type-chars":
    case "none":
    default:
      return {
        scale: 1,
        offsetXRatio: 0,
        offsetYRatio: 0,
        alpha: 1,
        rotateDeg: 0,
        blurPx: 0,
      };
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

function measureWordWidths(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  fontSize: number,
  fontFamily: string,
  uppercase = false,
  fontWeight = 700,
  italic = false,
  capitalize = false
): { widths: number[]; spaceWidth: number } {
  ctx.font = buildFontString(fontWeight, fontSize, fontFamily, italic);
  const spaceWidth = ctx.measureText(" ").width;
  const widths = words.map(
    (w) => ctx.measureText(formatWordText(w, uppercase, capitalize)).width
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
  uppercase = false,
  capitalize = false
): PositionedWord[][] | null {
  if (words.length === 0) return [];

  const singleLineWidth = sumLineWidth(widths, 0, words.length, spaceWidth);
  if (singleLineWidth <= maxLineWidth) {
    return [
      words.map((word, index) => ({
        word,
        index,
        width: widths[index] ?? 0,
        displayText: formatWordText(word, uppercase, capitalize),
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
        displayText: formatWordText(word, uppercase, capitalize),
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: widths[bestSplit + idx] ?? 0,
        displayText: formatWordText(word, uppercase, capitalize),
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
  capitalize = false
): CaptionLayout {
  let fontSize = Math.max(8, initialFontSize);
  const safeMaxWidth = Math.max(16, maxLineWidth / maxWordScale);

  for (let step = 0; step < 14; step++) {
    const { widths, spaceWidth } = measureWordWidths(
      ctx,
      words,
      fontSize,
      fontFamily,
      uppercase,
      fontWeight,
      italic,
      capitalize
    );
    const split = splitIntoAtMostTwoLines(
      words,
      widths,
      spaceWidth,
      safeMaxWidth,
      uppercase,
      capitalize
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

  const { widths, spaceWidth } = measureWordWidths(
    ctx,
    words,
    fontSize,
    fontFamily,
    uppercase,
    fontWeight,
    italic,
    capitalize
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
      capitalize
    );
    return {
      fontSize,
      lineHeight: fontSize * lineSpacingMul,
      lines: words.map((word, index) => [
        {
          word,
          index,
          width: shrunk.widths[index] ?? 0,
          displayText: formatWordText(word, uppercase, capitalize),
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
    capitalize
  );

  return {
    fontSize,
    lineHeight: fontSize * lineSpacingMul,
    lines: [
      words.slice(0, bestSplit).map((word, idx) => ({
        word,
        index: idx,
        width: finalMetrics.widths[idx] ?? 0,
        displayText: formatWordText(word, uppercase, capitalize),
      })),
      words.slice(bestSplit).map((word, idx) => ({
        word,
        index: bestSplit + idx,
        width: finalMetrics.widths[bestSplit + idx] ?? 0,
        displayText: formatWordText(word, uppercase, capitalize),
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

function drawHandUnderline(
  ctx: CanvasRenderingContext2D,
  measuredW: number,
  fontSize: number,
  color: string
) {
  const half = measuredW * 0.54;
  const y1 = fontSize * 0.5;
  const y2 = fontSize * 0.62;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, fontSize * 0.085);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-half, y1 + 1);
  if (typeof ctx.quadraticCurveTo === "function") {
    ctx.quadraticCurveTo(0, y1 - 3, half, y1 - 1);
  } else {
    ctx.lineTo(half, y1 - 1);
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.lineWidth = Math.max(1.5, fontSize * 0.06);
  ctx.moveTo(-half * 0.78, y2);
  if (typeof ctx.quadraticCurveTo === "function") {
    ctx.quadraticCurveTo(0, y2 + 2.5, half * 0.85, y2 - 1);
  } else {
    ctx.lineTo(half * 0.85, y2 - 1);
  }
  ctx.stroke();
  ctx.restore();
}

type ResolvedRenderConfig = {
  template: CaptionTemplate | undefined;
  resolveFontFamily: (key?: CaptionFontKey) => string;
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
  letterSpacingPx: number;
  strokeWidthRatio: number;
  strokeColor: string;
  useDropShadow: boolean;
  shadowBlurRatio: number;
  glowColor: string | undefined;
  shine: boolean;
  marginX: number;
  marginY: number;
  centerX: number;
  desiredCenterY: number;
  maxLineWidth: number;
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
  time: number
) {
  let renderText = text;
  if (
    cfg.animMode === "type-chars" &&
    isActive &&
    wordEnd > wordStart &&
    text.length > 1
  ) {
    const p = Math.max(
      0.18,
      Math.min(1, (time - wordStart) / Math.max(0.08, wordEnd - wordStart))
    );
    const count = Math.max(1, Math.ceil(text.length * p));
    renderText = text.slice(0, count);
  }

  const boxMode = cfg.boxMode;

  // Per-word decorators / background cards
  if (boxMode === "paper-tags" && typeof ctx.fill === "function") {
    const padX = wordFontSize * 0.28;
    const padY = wordFontSize * 0.16;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = Math.max(4, wordFontSize * 0.18);
    ctx.shadowOffsetY = Math.max(2, wordFontSize * 0.08);
    ctx.fillStyle = isActive
      ? cfg.accentColor
      : cfg.template?.boxColor ?? "#C2410C";
    drawRoundedBox(
      ctx,
      -measuredW / 2 - padX,
      -wordFontSize * 0.54 - padY * 0.5,
      measuredW + padX * 2,
      wordFontSize * 1.08 + padY,
      wordFontSize * 0.16
    );
    ctx.fill();
    ctx.restore();
  } else if (boxMode === "per-word-glass" && typeof ctx.fill === "function") {
    const padX = wordFontSize * 0.24;
    const padY = wordFontSize * 0.14;
    ctx.fillStyle = isActive
      ? cfg.accentColor
      : cfg.template?.boxColor ?? "rgba(12, 14, 20, 0.72)";
    drawRoundedBox(
      ctx,
      -measuredW / 2 - padX,
      -wordFontSize * 0.56 - padY * 0.5,
      measuredW + padX * 2,
      wordFontSize * 1.12 + padY,
      wordFontSize * 0.26
    );
    ctx.fill();
  } else if (boxMode === "active-box" && isActive && typeof ctx.fill === "function") {
    const padX = wordFontSize * 0.24;
    const padY = wordFontSize * 0.14;
    ctx.fillStyle = cfg.template?.boxColor ?? "rgba(34, 197, 94, 0.2)";
    drawRoundedBox(
      ctx,
      -measuredW / 2 - padX,
      -wordFontSize * 0.56 - padY * 0.5,
      measuredW + padX * 2,
      wordFontSize * 1.12 + padY,
      wordFontSize * 0.18
    );
    ctx.fill();
    if (typeof ctx.stroke === "function") {
      ctx.lineWidth = Math.max(1.5, wordFontSize * 0.06);
      ctx.strokeStyle = cfg.template?.boxBorderColor ?? cfg.accentColor;
      ctx.stroke();
    }
  } else if (boxMode === "word-pill" && typeof ctx.fill === "function") {
    const hasSecondary = !isActive && Boolean(cfg.template?.secondaryBoxColor);
    if (isActive || hasSecondary) {
      const padX = wordFontSize * 0.24;
      const padY = wordFontSize * 0.16;
      ctx.fillStyle = isActive
        ? cfg.accentColor
        : cfg.template!.secondaryBoxColor!;
      if (isActive && cfg.glowColor) {
        ctx.shadowColor = cfg.glowColor;
        ctx.shadowBlur = wordFontSize * 0.45;
      }
      drawRoundedBox(
        ctx,
        -measuredW / 2 - padX,
        -wordFontSize * 0.56 - padY * 0.5,
        measuredW + padX * 2,
        wordFontSize * 1.12 + padY,
        wordFontSize * 0.28
      );
      ctx.fill();
      if (!isActive && cfg.template?.secondaryBorderColor && typeof ctx.stroke === "function") {
        ctx.lineWidth = Math.max(1.5, wordFontSize * 0.06);
        ctx.strokeStyle = cfg.template.secondaryBorderColor;
        ctx.stroke();
      }
      ctx.shadowColor = "transparent";
    }
  } else if (boxMode === "word-strike" && isActive && typeof ctx.fill === "function") {
    const padX = wordFontSize * 0.16;
    ctx.fillStyle = cfg.accentColor;
    drawRoundedBox(
      ctx,
      -measuredW / 2 - padX,
      -wordFontSize * 0.15,
      measuredW + padX * 2,
      wordFontSize * 0.62,
      wordFontSize * 0.14
    );
    ctx.fill();
  } else if (boxMode === "word-underline" && isActive && typeof ctx.fill === "function") {
    ctx.fillStyle = cfg.accentColor;
    drawRoundedBox(
      ctx,
      -measuredW / 2,
      wordFontSize * 0.46,
      measuredW,
      Math.max(2.5, wordFontSize * 0.11),
      wordFontSize * 0.05
    );
    ctx.fill();
  } else if (boxMode === "hand-underline" && isActive) {
    drawHandUnderline(ctx, measuredW, wordFontSize, cfg.accentColor);
  }

  const insideSolidPill =
    (isActive && (boxMode === "word-pill" || boxMode === "word-strike" || boxMode === "paper-tags")) ||
    boxMode === "per-word-glass" ||
    boxMode === "paper-tags";

  const strokeWidth =
    cfg.strokeWidthRatio > 0 ? Math.max(2, wordFontSize * cfg.strokeWidthRatio) : 0;

  if (!insideSolidPill) {
    if ((isActive || cfg.template?.id === "glow-caps" || cfg.template?.id === "zyada") && cfg.glowColor) {
      ctx.shadowColor = cfg.glowColor;
      ctx.shadowBlur = Math.max(6, wordFontSize * 0.42);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    } else if (cfg.useDropShadow) {
      const blur = wordFontSize * cfg.shadowBlurRatio;
      ctx.shadowColor = blur > 0 ? "rgba(0, 0, 0, 0.78)" : "transparent";
      ctx.shadowBlur = blur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = blur > 0 ? Math.max(1.5, wordFontSize * 0.07) : 0;
    } else {
      ctx.shadowColor = "transparent";
    }

    if (strokeWidth > 0) {
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = cfg.strokeColor;
      ctx.strokeText(renderText, 0, 0);
    }
  }

  if (!((isActive || cfg.template?.id === "glow-caps" || cfg.template?.id === "zyada") && cfg.glowColor && !insideSolidPill)) {
    ctx.shadowColor = "transparent";
  }

  let effectiveFill: string | CanvasGradient = fillColor;
  if (
    cfg.template?.gradientColors &&
    typeof ctx.createLinearGradient === "function" &&
    boxMode !== "paper-tags"
  ) {
    const [c1, c2] = cfg.template.gradientColors;
    const grad = ctx.createLinearGradient(-measuredW / 2, -wordFontSize / 2, measuredW / 2, wordFontSize / 2);
    grad.addColorStop(0, isActive ? cfg.accentColor : c1);
    grad.addColorStop(1, c2);
    effectiveFill = grad;
  }

  if (cfg.template?.boxMode === "word-pill" && !isActive && cfg.template.secondaryTextColor) {
    effectiveFill = cfg.template.secondaryTextColor;
  }

  if (cfg.template?.multiColors && cfg.template.multiColors.length > 0 && isActive) {
    effectiveFill =
      cfg.template.multiColors[wordIndex % cfg.template.multiColors.length] ??
      cfg.accentColor;
  }

  if (cfg.template?.boxMode === "word-outline") {
    ctx.lineWidth = Math.max(2.5, wordFontSize * 0.14);
    ctx.strokeStyle = isActive ? cfg.accentColor : cfg.baseTextColor ?? "#FFFFFF";
    ctx.strokeText(renderText, 0, 0);
    effectiveFill = isActive ? cfg.accentColor : "rgba(255, 255, 255, 0.12)";
  }

  ctx.fillStyle = effectiveFill;
  ctx.fillText(renderText, 0, 0);

  // Continuous deterministic shine sweep when enabled
  if (cfg.shine && measuredW > 4) {
    const sweepPhase = (time * 1.15) % 1;
    const sweepX = -measuredW * 0.7 + sweepPhase * (measuredW * 1.4);
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(renderText, Math.min(measuredW * 0.04, Math.max(-measuredW * 0.04, sweepX * 0.03)), -0.5);
    ctx.restore();
  }
}

function renderScaleEmphasisLayout(
  ctx: CanvasRenderingContext2D,
  words: readonly Word[],
  activeIndex: number,
  time: number,
  cfg: ResolvedRenderConfig,
  height: number
) {
  let heroIdx = activeIndex;
  if (heroIdx < 0) {
    let bestLen = -1;
    for (let i = 0; i < words.length; i++) {
      if (words[i]!.text.length > bestLen) {
        bestLen = words[i]!.text.length;
        heroIdx = i;
      }
    }
  }
  heroIdx = Math.max(0, Math.min(words.length - 1, heroIdx));

  const topWords = words.slice(0, heroIdx);
  const heroWord = words[heroIdx]!;
  const bottomWords = words.slice(heroIdx + 1);

  const heroBaseScale = cfg.template?.id === "kinetic-stack" ? 1.38 : 1.78;
  const smallScale = 0.62;
  let baseSize = cfg.fontSize;

  const topTxt = topWords.map((w) => formatWordText(w, cfg.uppercase, cfg.capitalize)).join(" ");
  const heroTxt = formatWordText(
    heroWord,
    cfg.uppercase || cfg.template?.id === "viral-minimalist" || cfg.template?.id === "kinetic-stack",
    cfg.capitalize
  );
  const bottomTxt = bottomWords
    .map((w) => formatWordText(w, cfg.uppercase, cfg.capitalize))
    .join(" ");

  for (let step = 0; step < 12; step++) {
    ctx.font = buildFontString(cfg.fontWeight, baseSize * heroBaseScale, cfg.baseFontFamily, cfg.baseItalic);
    const hw = ctx.measureText(heroTxt).width;
    ctx.font = buildFontString(700, baseSize * smallScale, cfg.baseFontFamily, false);
    const tw = topTxt ? ctx.measureText(topTxt).width : 0;
    const bw = bottomTxt ? ctx.measureText(bottomTxt).width : 0;
    if (Math.max(hw, tw, bw) * 1.08 <= cfg.maxLineWidth) break;
    baseSize = Math.max(8, baseSize * 0.88);
  }

  const smallSize = Math.max(10, baseSize * smallScale);
  const heroSize = baseSize * heroBaseScale;
  const leadingMul = cfg.template?.id === "kinetic-stack" ? 0.56 : 0.66;
  const topGap = heroSize * leadingMul + smallSize * 0.45;
  const bottomGap = heroSize * leadingMul + smallSize * 0.42;

  const heroY = Math.max(
    cfg.marginY + heroSize * 0.6 + (topWords.length > 0 ? topGap : 0),
    Math.min(
      height - cfg.marginY - heroSize * 0.55 - (bottomWords.length > 0 ? bottomGap : 0),
      cfg.desiredCenterY
    )
  );

  // Top lead line
  if (topTxt) {
    ctx.save();
    const xOffset = cfg.template?.id === "viral-minimalist" ? -heroSize * 0.35 : 0;
    ctx.translate(cfg.centerX + xOffset, heroY - topGap);
    ctx.font = buildFontString(700, smallSize, cfg.baseFontFamily, false);
    drawStyledWordText(
      ctx,
      topTxt,
      smallSize,
      cfg.baseTextColor,
      false,
      cfg,
      ctx.measureText(topTxt).width,
      0,
      topWords[0]!.start,
      topWords[topWords.length - 1]!.end,
      time
    );
    ctx.restore();
  }

  // Focal hero middle word
  {
    const anim = computeAnimationState(cfg.animMode, time - heroWord.start);
    ctx.save();
    ctx.translate(cfg.centerX, heroY + anim.offsetYRatio * heroSize);
    if (anim.scale !== 1) ctx.scale(anim.scale, anim.scale);
    ctx.globalAlpha = anim.alpha;
    ctx.font = buildFontString(cfg.fontWeight, heroSize, cfg.baseFontFamily, cfg.baseItalic);
    drawStyledWordText(
      ctx,
      heroTxt,
      heroSize,
      cfg.accentColor,
      true,
      cfg,
      ctx.measureText(heroTxt).width,
      heroIdx,
      heroWord.start,
      heroWord.end,
      time
    );
    ctx.restore();
  }

  // Bottom trailing line
  if (bottomTxt) {
    ctx.save();
    const xOffset = cfg.template?.id === "viral-minimalist" ? heroSize * 0.35 : 0;
    ctx.translate(cfg.centerX + xOffset, heroY + bottomGap);
    const botFamily = cfg.template?.thirdFontKey
      ? cfg.resolveFontFamily(cfg.template.thirdFontKey)
      : cfg.baseFontFamily;
    ctx.font = buildFontString(
      700,
      smallSize,
      botFamily,
      cfg.template?.id === "ekdam" || cfg.template?.id === "viral-minimalist"
    );
    drawStyledWordText(
      ctx,
      bottomTxt,
      smallSize,
      cfg.template?.kickerColor ?? cfg.baseTextColor,
      false,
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
  const splitTop = words.length >= 3 ? 1 : 0;
  const heroIdx = words.length >= 3 ? 1 : 0;
  const topWords = words.slice(0, splitTop);
  const heroWord = words[heroIdx]!;
  const bottomWords = words.slice(heroIdx + 1);

  const isInkFlow = cfg.template?.id === "ink-flow";
  const heroFamily = isInkFlow ? cfg.activeFontFamily : cfg.baseFontFamily;
  const topFamily = isInkFlow ? cfg.baseFontFamily : cfg.activeFontFamily;
  const bottomFamily = cfg.template?.thirdFontKey
    ? cfg.resolveFontFamily(cfg.template.thirdFontKey)
    : cfg.baseFontFamily;

  let baseSize = cfg.fontSize;
  const topTxt = topWords.map((w) => w.text).join(" ");
  const heroTxt = formatWordText(
    heroWord,
    cfg.template?.id === "magazine" ? true : cfg.uppercase,
    isInkFlow
  );
  const botTxt = bottomWords
    .map((w) => formatWordText(w, cfg.template?.id === "trio-lockup", false))
    .join(" ");

  const heroMul = isInkFlow ? 1.82 : 1.54;
  for (let step = 0; step < 12; step++) {
    ctx.font = buildFontString(cfg.fontWeight, baseSize * heroMul, heroFamily, cfg.baseItalic);
    if (ctx.measureText(heroTxt).width * 1.08 <= cfg.maxLineWidth) break;
    baseSize = Math.max(8, baseSize * 0.88);
  }

  const heroSize = baseSize * heroMul;
  const subSize = Math.max(10, baseSize * 0.56);
  const centerY = Math.max(
    cfg.marginY + heroSize * 0.8,
    Math.min(height - cfg.marginY - heroSize * 0.8, cfg.desiredCenterY)
  );

  // Center Hero
  const heroAnim = computeAnimationState(
    cfg.animMode,
    time - heroWord.start
  );
  ctx.save();
  ctx.translate(cfg.centerX, centerY);
  if (heroAnim.scale !== 1) ctx.scale(heroAnim.scale, heroAnim.scale);
  ctx.globalAlpha = heroAnim.alpha;
  ctx.font = buildFontString(
    isInkFlow ? 400 : cfg.fontWeight,
    heroSize,
    heroFamily,
    cfg.baseItalic && !isInkFlow
  );
  drawStyledWordText(
    ctx,
    heroTxt,
    heroSize,
    heroIdx === activeIndex ? cfg.accentColor : cfg.baseTextColor,
    heroIdx === activeIndex,
    cfg,
    ctx.measureText(heroTxt).width,
    heroIdx,
    heroWord.start,
    heroWord.end,
    time
  );
  ctx.restore();

  // Top Script / Serif accent overlapping top-left/center
  if (topTxt) {
    ctx.save();
    ctx.translate(cfg.centerX - heroSize * 0.25, centerY - heroSize * 0.52);
    if (typeof ctx.rotate === "function") ctx.rotate((-2.5 * Math.PI) / 180);
    ctx.font = buildFontString(isInkFlow ? 700 : 400, subSize * 1.25, topFamily, !isInkFlow);
    drawStyledWordText(
      ctx,
      topTxt,
      subSize * 1.25,
      cfg.template?.scriptColor ?? "#FFFFFF",
      activeIndex === 0,
      cfg,
      ctx.measureText(topTxt).width,
      0,
      topWords[0]!.start,
      topWords[topWords.length - 1]!.end,
      time
    );
    ctx.restore();
  }

  // Bottom small tracked kicker
  if (botTxt) {
    ctx.save();
    const xOff = cfg.template?.id === "trio-lockup" ? 0 : heroSize * 0.35;
    ctx.translate(cfg.centerX + xOff, centerY + heroSize * 0.58);
    ctx.font = buildFontString(
      600,
      subSize,
      bottomFamily,
      cfg.template?.id === "magazine"
    );
    if (cfg.template?.id === "trio-lockup") setLetterSpacingSafe(ctx, subSize * 0.16);
    drawStyledWordText(
      ctx,
      botTxt,
      subSize,
      cfg.template?.kickerColor ?? "#FFFFFF",
      activeIndex > heroIdx,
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
  const baseSize = Math.max(11, cfg.fontSize * 0.92);
  const stepY = baseSize * 1.08;
  const startY = Math.max(
    cfg.marginY + baseSize * 0.7,
    Math.min(
      height - cfg.marginY - stepY * (count - 0.3),
      cfg.desiredCenterY - ((count - 1) * stepY) / 2
    )
  );
  const maxOffset = Math.min(cfg.maxLineWidth * 0.28, baseSize * 2.1);

  for (let i = 0; i < count; i++) {
    const w = displayWords[i]!;
    const frac = count > 1 ? i / (count - 1) - 0.5 : 0;
    const scaleBoost = cfg.template?.id === "word-stairs" ? 0.8 + i * 0.25 : 0.95 + i * 0.08;
    const isAlt = cfg.template?.alternateFonts && i % 2 === 1;
    const fontFamily = isAlt ? cfg.activeFontFamily : cfg.baseFontFamily;
    const italic = isAlt ? cfg.activeItalic : cfg.baseItalic;
    const weight = isAlt ? cfg.activeFontWeight : cfg.fontWeight;
    const fontSize = baseSize * scaleBoost;
    const text = formatWordText(w, cfg.uppercase, cfg.capitalize);
    const isActive = i === activeIndex;
    const anim = isActive
      ? computeAnimationState(cfg.animMode, time - w.start)
      : { scale: 1, offsetXRatio: 0, offsetYRatio: 0, alpha: 1, rotateDeg: 0, blurPx: 0 };

    ctx.save();
    ctx.translate(
      cfg.centerX + frac * maxOffset * 2 + anim.offsetXRatio * fontSize,
      startY + i * stepY + anim.offsetYRatio * fontSize
    );
    if (anim.scale !== 1) ctx.scale(anim.scale, anim.scale);
    ctx.globalAlpha = anim.alpha;
    ctx.font = buildFontString(weight, fontSize, fontFamily, italic);
    drawStyledWordText(
      ctx,
      text,
      fontSize,
      isActive ? cfg.accentColor : cfg.baseTextColor,
      isActive,
      cfg,
      ctx.measureText(text).width,
      i,
      w.start,
      w.end,
      time
    );
    ctx.restore();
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
  const baseSize = Math.max(12, cfg.fontSize * 0.94);
  const centerY = Math.max(
    cfg.marginY + baseSize * 1.4,
    Math.min(height - cfg.marginY - baseSize * 1.4, cfg.desiredCenterY)
  );
  const presets = [
    { dx: -1.65, dy: -0.58, rot: -5 },
    { dx: 1.55, dy: -0.45, rot: 4 },
    { dx: -1.15, dy: 0.68, rot: 3 },
    { dx: 1.35, dy: 0.72, rot: -4 },
  ];

  for (let i = 0; i < count; i++) {
    const w = words[i]!;
    const p = presets[i]!;
    const isActive = i === activeIndex;
    const fontSize = isActive ? baseSize * 1.24 : baseSize * 0.94;
    const txt = formatWordText(w, cfg.uppercase, cfg.capitalize);
    const anim = isActive
      ? computeAnimationState(cfg.animMode, time - w.start)
      : { scale: 1, offsetXRatio: 0, offsetYRatio: 0, alpha: 1, rotateDeg: 0, blurPx: 0 };

    ctx.save();
    ctx.translate(
      cfg.centerX + Math.max(-cfg.maxLineWidth * 0.3, Math.min(cfg.maxLineWidth * 0.3, p.dx * baseSize * 0.85)),
      centerY + p.dy * baseSize * 0.95
    );
    if (typeof ctx.rotate === "function") {
      ctx.rotate(((p.rot + anim.rotateDeg) * Math.PI) / 180);
    }
    if (anim.scale !== 1) ctx.scale(anim.scale, anim.scale);
    ctx.font = buildFontString(cfg.fontWeight, fontSize, cfg.baseFontFamily, cfg.baseItalic);
    drawStyledWordText(
      ctx,
      txt,
      fontSize,
      isActive ? cfg.accentColor : cfg.baseTextColor,
      isActive,
      cfg,
      ctx.measureText(txt).width,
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
  const splitAt =
    caption.words.length >= 3 ? Math.floor(caption.words.length / 2) : 1;
  const topWords = caption.words.slice(0, splitAt);
  const bottomWords = caption.words.slice(splitAt);

  const topFontFamily = cfg.activeFontFamily;
  const topFontWeight = cfg.activeFontWeight;
  const bottomFontFamily = cfg.baseFontFamily;
  const topScaleBoost =
    cfg.template?.activeFontKey === "alex-brush" ||
    cfg.template?.activeFontKey === "allura" ||
    cfg.template?.activeFontKey === "great-vibes" ||
    cfg.template?.activeFontKey === "imperial-script" ||
    cfg.template?.activeFontKey === "satisfy"
      ? 1.42
      : 1.24;

  let stackSize = cfg.fontSize;
  const topRawText = topWords.map((w) => w.text).join(" ");
  const bottomRawText = bottomWords
    .map((w) => formatWordText(w, cfg.uppercase, cfg.capitalize))
    .join(" ");

  for (let step = 0; step < 12; step++) {
    ctx.font = buildFontString(topFontWeight, stackSize * topScaleBoost, topFontFamily, false);
    const tw = ctx.measureText(topRawText).width;
    ctx.font = buildFontString(cfg.fontWeight, stackSize, bottomFontFamily, cfg.baseItalic);
    const bw = ctx.measureText(bottomRawText).width;
    if (Math.max(tw, bw) * 1.06 <= cfg.maxLineWidth) break;
    stackSize = Math.max(8, stackSize * 0.88);
  }

  const bottomY = Math.min(
    height - cfg.marginY - stackSize * 0.55,
    Math.max(cfg.marginY + stackSize * 1.5, cfg.desiredCenterY + stackSize * 0.25)
  );
  const topY =
    cfg.template?.stackMode === "script-bottom-center"
      ? bottomY + stackSize * 0.52
      : bottomY - stackSize * 0.68;

  // Draw display anchor words
  ctx.font = buildFontString(cfg.fontWeight, stackSize, bottomFontFamily, cfg.baseItalic);
  const bSpace = ctx.measureText(" ").width;
  const bWidths = bottomWords.map((w) =>
    ctx.measureText(formatWordText(w, cfg.uppercase, cfg.capitalize)).width
  );
  const bTotalW =
    bWidths.reduce((s, w) => s + w, 0) +
    Math.max(0, bottomWords.length - 1) * bSpace;
  let bx = cfg.centerX - bTotalW / 2;

  for (let i = 0; i < bottomWords.length; i++) {
    const w = bottomWords[i]!;
    const globalIdx = splitAt + i;
    const isSpoken = globalIdx === activeIndex;
    const txt = formatWordText(w, cfg.uppercase, cfg.capitalize);
    const wordAnim = isSpoken
      ? computeAnimationState(cfg.animMode, time - w.start)
      : { scale: 1, offsetXRatio: 0, offsetYRatio: 0, alpha: 1, rotateDeg: 0, blurPx: 0 };

    ctx.save();
    ctx.translate(bx + bWidths[i]! / 2, bottomY);
    if (wordAnim.scale !== 1) ctx.scale(wordAnim.scale, wordAnim.scale);
    ctx.globalAlpha = wordAnim.alpha;
    drawStyledWordText(
      ctx,
      txt,
      stackSize,
      isSpoken ? cfg.accentColor : cfg.baseTextColor,
      isSpoken,
      cfg,
      bWidths[i]!,
      globalIdx,
      w.start,
      w.end,
      time
    );
    ctx.restore();
    bx += bWidths[i]! + bSpace;
  }

  // Draw tilted calligraphy signature script overlapping
  const topSize = stackSize * topScaleBoost;
  ctx.font = buildFontString(topFontWeight, topSize, topFontFamily, false);
  const tSpace = ctx.measureText(" ").width;
  const tWidths = topWords.map((w) => ctx.measureText(w.text).width);
  const tTotalW =
    tWidths.reduce((s, w) => s + w, 0) + Math.max(0, topWords.length - 1) * tSpace;

  const anchorShiftX =
    cfg.template?.stackMode === "script-top-left" ? -bTotalW * 0.25 : 0;

  ctx.save();
  ctx.translate(cfg.centerX + anchorShiftX, topY);
  if (typeof ctx.rotate === "function") {
    ctx.rotate((-3.5 * Math.PI) / 180);
  }
  let tx = -tTotalW / 2;
  for (let i = 0; i < topWords.length; i++) {
    const w = topWords[i]!;
    const isSpoken = i === activeIndex;
    const wordAnim = isSpoken
      ? computeAnimationState(cfg.animMode, time - w.start)
      : { scale: 1, offsetXRatio: 0, offsetYRatio: 0, alpha: 1, rotateDeg: 0, blurPx: 0 };

    ctx.save();
    ctx.translate(tx + tWidths[i]! / 2, 0);
    if (wordAnim.scale !== 1) ctx.scale(wordAnim.scale, wordAnim.scale);
    ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
    ctx.shadowBlur = Math.max(4, topSize * 0.18);
    ctx.lineWidth = Math.max(1.5, topSize * 0.06);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.78)";
    ctx.strokeText(w.text, 0, 0);
    ctx.fillStyle = isSpoken ? cfg.accentColor : cfg.template?.scriptColor ?? "#FFFFFF";
    ctx.fillText(w.text, 0, 0);
    ctx.restore();
    tx += tWidths[i]! + tSpace;
  }
  ctx.restore();
}

/**
 * Pure canvas renderer supporting all FluxoCut-style creator presets + bespoke customization.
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

  const userFontKey = style.fontKey as CaptionFontKey | undefined;
  const baseFontFamily = userFontKey
    ? resolveFontFamily(userFontKey)
    : template
      ? resolveFontFamily(template.fontKey)
      : fallbackFamily;

  const activeFontFamily = userFontKey
    ? baseFontFamily
    : template?.activeFontKey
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
  const capitalize = style.capitalize ?? Boolean(template?.capitalize);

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

  const lineSpacing = style.lineSpacing ?? template?.lineSpacing ?? 1.28;
  const wordSpacingPx = style.wordSpacingPx ?? 0;
  const letterSpacingPx =
    (style.letterSpacingEm ?? template?.letterSpacingEm ?? 0) * baseFontSize;

  const defaultStrokeRatio =
    template?.strokeWidthRatio !== undefined
      ? template.strokeWidthRatio
      : style.preset === "soft-shadow"
        ? 0
        : style.preset === "bold-upper"
          ? 0.2
          : 0.16;
  const strokeWidthRatio =
    style.stroke === false
      ? 0
      : style.strokeWidthRatio ??
        (style.stroke === true ? Math.max(0.14, defaultStrokeRatio) : defaultStrokeRatio);

  const useDropShadow =
    style.dropShadow ?? (template?.shadowBlurRatio !== 0);
  const shadowBlurRatio =
    template?.shadowBlurRatio !== undefined ? template.shadowBlurRatio : 0.16;
  const glowColor =
    style.glow === false
      ? undefined
      : template?.glowColor ??
        (style.glow === true ? accentColor : undefined);

  const cfg: ResolvedRenderConfig = {
    template,
    resolveFontFamily,
    baseFontFamily,
    activeFontFamily,
    fontWeight,
    activeFontWeight,
    baseItalic,
    activeItalic,
    uppercase,
    capitalize,
    baseTextColor,
    accentColor,
    boxMode,
    animMode,
    fontSize: baseFontSize,
    lineSpacing,
    wordSpacingPx,
    letterSpacingPx,
    strokeWidthRatio,
    strokeColor: style.strokeColor ?? template?.strokeColor ?? "rgba(0, 0, 0, 0.94)",
    useDropShadow,
    shadowBlurRatio,
    glowColor,
    shine: Boolean(style.shine ?? template?.shine),
    marginX,
    marginY,
    centerX,
    desiredCenterY,
    maxLineWidth,
  };

  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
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

  // Standard 1–2 line inline & editorial-split renderer
  const hasScaleAnim =
    animMode === "pop" || animMode === "bounce" || animMode === "punch-build";
  const extraPaddingScale =
    boxMode === "per-word-glass" || boxMode === "paper-tags" ? 1.12 : 1;
  const maxWordScale =
    (animMode === "bounce" ? BOUNCE_MAX_SCALE : hasScaleAnim ? POP_MAX_SCALE : 1) *
    extraPaddingScale;

  if (letterSpacingPx !== 0) setLetterSpacingSafe(ctx, letterSpacingPx);

  const layout = layoutCaptionLines(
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
    capitalize
  );

  const { fontSize, lineHeight, lines } = layout;
  ctx.font = buildFontString(fontWeight, fontSize, baseFontFamily, baseItalic);

  const rawSpaceWidth = ctx.measureText(" ").width;
  const strokeGapBoost = strokeWidthRatio > 0 ? fontSize * strokeWidthRatio * 0.75 : 0;
  const spaceWidth =
    (boxMode === "per-word-glass" || boxMode === "paper-tags" || template?.wideWordGap
      ? Math.max(rawSpaceWidth * 1.55, fontSize * 0.4)
      : rawSpaceWidth) +
    strokeGapBoost +
    wordSpacingPx;

  const totalBlockHeight = lines.length * lineHeight;
  const minCenterY = marginY + totalBlockHeight / 2;
  const maxCenterY = Math.max(minCenterY, height - marginY - totalBlockHeight / 2);
  const blockCenterY = Math.max(minCenterY, Math.min(maxCenterY, desiredCenterY));
  const firstLineCenterY = blockCenterY - totalBlockHeight / 2 + lineHeight / 2;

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
      centerX - maxW / 2 - padX,
      blockCenterY - totalBlockHeight / 2 - padY,
      maxW + padX * 2,
      totalBlockHeight + padY * 2,
      radius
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
          const legacyKaraokeGreen =
            !template && style.preset === "karaoke-pill" && accentColor === "#FACC15";
          fillColor =
            template?.activeTextColor ??
            (style.preset === "karaoke-pill" ? "#0B0D0F" : "#0B0B0B");
          if (legacyKaraokeGreen) {
            cfg.accentColor = "#22C55E";
          }
        } else if (boxMode === "per-word-glass" || boxMode === "active-box" || boxMode === "paper-tags") {
          fillColor = template?.activeTextColor ?? "#FFFFFF";
        } else if (boxMode === "word-underline" || boxMode === "hand-underline") {
          fillColor = template?.activeTextColor ?? accentColor;
        } else if (style.preset !== "clean" && (template || style.preset !== "soft-shadow")) {
          fillColor = accentColor;
        }
      }

      const anim = isActive
        ? computeAnimationState(animMode, time - item.word.start)
        : { scale: 1, offsetXRatio: 0, offsetYRatio: 0, alpha: 1, rotateDeg: 0, blurPx: 0 };

      const useAltFont = Boolean(
        !style.fontKey &&
          ((isActive && (template?.activeFontKey || template?.activeItalic !== undefined)) ||
            (template?.alternateFonts && item.index % 2 === 1) ||
            (template?.layoutVariant === "editorial-split" && lineIdx === 1))
      );

      const effectiveFontKey = useAltFont
        ? template?.activeFontKey ?? template?.fontKey
        : template?.fontKey;

      const scriptScaleBoost =
        effectiveFontKey === "alex-brush" ||
        effectiveFontKey === "allura" ||
        effectiveFontKey === "great-vibes" ||
        effectiveFontKey === "imperial-script"
          ? 1.32
          : effectiveFontKey === "dancing-script" ||
              effectiveFontKey === "caveat" ||
              effectiveFontKey === "satisfy"
            ? 1.18
            : effectiveFontKey === "instrument-serif" ||
                effectiveFontKey === "playfair"
              ? 1.1
              : 1;

      const wordFontSize = useAltFont ? fontSize * scriptScaleBoost : fontSize;
      const wordWeight = useAltFont
        ? template?.activeFontWeight ?? fontWeight
        : fontWeight;
      const wordItalic = useAltFont
        ? template?.activeItalic ?? baseItalic
        : baseItalic;
      const wordFamily =
        useAltFont && effectiveFontKey
          ? resolveFontFamily(effectiveFontKey)
          : baseFontFamily;

      const wordFont = buildFontString(wordWeight, wordFontSize, wordFamily, wordItalic);
      const lineText =
        template?.layoutVariant === "editorial-split" && lineIdx === 1
          ? item.displayText.toUpperCase()
          : item.displayText;

      ctx.save();
      ctx.font = wordFont;
      const measuredW = useAltFont ? ctx.measureText(lineText).width : item.width;
      const dimAlpha =
        !isActive && template?.dimInactiveAlpha !== undefined
          ? template.dimInactiveAlpha
          : 1;
      ctx.globalAlpha = anim.alpha * dimAlpha;

      const tiltDeg = template?.tiltAlternating
        ? (item.index % 2 === 0 ? -2.8 : 2.6) + anim.rotateDeg
        : anim.rotateDeg;

      ctx.translate(
        wordCenterX + anim.offsetXRatio * fontSize,
        lineY + anim.offsetYRatio * fontSize
      );
      if (tiltDeg !== 0 && typeof ctx.rotate === "function") {
        ctx.rotate((tiltDeg * Math.PI) / 180);
      }
      if (anim.scale !== 1) {
        ctx.scale(anim.scale, anim.scale);
      }
      if (anim.blurPx > 0.2 && "filter" in ctx) {
        (ctx as CanvasRenderingContext2D & { filter: string }).filter =
          `blur(${anim.blurPx.toFixed(1)}px)`;
      }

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
        time
      );

      ctx.restore();
      cursorX += item.width + spaceWidth;
    }
  }

  setLetterSpacingSafe(ctx, 0);
  ctx.restore();
}
