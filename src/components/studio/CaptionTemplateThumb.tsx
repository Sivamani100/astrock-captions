"use client";

import React from "react";
import type {
  CaptionBackdropTone,
  CaptionTemplate,
} from "@/config/captionTemplates";
import {
  clampFontWeight,
  FONT_CSS_VAR_MAP,
  getFontOpticalScale,
  SCRIPT_FONT_KEYS,
} from "@/lib/studio/fonts";

const BACKDROP_GRADIENTS: Record<CaptionBackdropTone, string> = {
  midnight:
    "radial-gradient(120% 95% at 22% 18%, #1e293b 0%, #0f172a 52%, #070b14 100%)",
  slate:
    "radial-gradient(120% 95% at 78% 20%, #27303f 0%, #151922 55%, #0b0d12 100%)",
  amber:
    "radial-gradient(110% 90% at 20% 85%, #45210e 0%, #1f1410 48%, #0d0b0c 100%)",
  emerald:
    "radial-gradient(115% 95% at 80% 82%, #0c3528 0%, #0d1d1b 50%, #090e10 100%)",
  indigo:
    "radial-gradient(115% 95% at 24% 22%, #1d2a5c 0%, #12172b 52%, #090b14 100%)",
  rose:
    "radial-gradient(115% 95% at 78% 24%, #441628 0%, #1d111a 52%, #0b090e 100%)",
  cinema:
    "radial-gradient(125% 95% at 50% 10%, #2b2623 0%, #161414 54%, #09090b 100%)",
};

export function getTemplateBackdropCss(tpl: CaptionTemplate): string {
  const tone = tpl.backdropTone ?? "slate";
  return BACKDROP_GRADIENTS[tone];
}

function buildTextShadow(
  tpl: CaptionTemplate,
  opts?: { isActive?: boolean; isScript?: boolean; insidePill?: boolean }
): string | undefined {
  if (opts?.insidePill) return undefined;

  if (
    tpl.glowColor &&
    (opts?.isActive || tpl.glowAllWords)
  ) {
    return `0 0 8px ${tpl.glowColor}, 0 0 18px ${tpl.glowColor}, 0 1px 3px rgba(0,0,0,0.85)`;
  }

  if (opts?.isScript) {
    return "0 2px 10px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.95)";
  }

  if (tpl.shadowStyle === "none") return undefined;

  const strokeOn = (tpl.strokeWidthRatio ?? 0) >= 0.1;
  if (tpl.shadowStyle === "hard") {
    const hard = "1.5px 2.5px 0 rgba(0,0,0,0.92)";
    return strokeOn
      ? `0 1px 0 #000, -1px 0 0 #000, 1px 0 0 #000, 0 -1px 0 #000, ${hard}`
      : hard;
  }

  if (strokeOn) {
    return "0 1px 0 #000, -1px 0 0 #000, 1px 0 0 #000, 0 -1px 0 #000, 0 3px 8px rgba(0,0,0,0.72)";
  }

  if (tpl.shadowStyle === "ambient") {
    return "0 2px 10px rgba(0,0,0,0.86), 0 1px 3px rgba(0,0,0,0.9)";
  }

  return "0 2px 6px rgba(0,0,0,0.82)";
}

function HandUnderlineSvg({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 14"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-1.5 left-[-6%] h-[9px] w-[112%]"
    >
      <path
        d="M2 5 Q50 1 98 4"
        fill="none"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M14 10.5 Q52 13 88 9.5"
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.82"
      />
    </svg>
  );
}

function formatThumbText(
  text: string,
  uppercase?: boolean,
  capitalize?: boolean
): string {
  if (uppercase) return text.toUpperCase();
  if (capitalize && text.length > 0) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  return text;
}

/**
 * Shared 1:1 visual specimen renderer for caption templates.
 * Matches `renderCaption.ts` typography, weights (zero faux-bold), spacing,
 * pill silhouettes, gradients, glows, shadows, and reading order.
 */
export function CaptionTemplateThumb({
  template: tpl,
  size = "compact",
}: {
  template: CaptionTemplate;
  size?: "compact" | "regular";
}) {
  const words = tpl.previewWords;
  const s = size === "regular" ? 1.42 : 1.12;
  const letterTrack = tpl.letterSpacingEm ? `${tpl.letterSpacingEm}em` : undefined;
  const baseWeight = clampFontWeight(tpl.fontKey, tpl.fontWeight);
  const altKey = tpl.activeFontKey ?? tpl.fontKey;
  const altWeight = clampFontWeight(altKey, tpl.activeFontWeight ?? tpl.fontWeight);

  if (tpl.layoutVariant === "stacked-overlap" && words.length >= 2) {
    const isScriptBottom = tpl.stackMode === "script-bottom-center";
    const isTopLeft = tpl.stackMode === "script-top-left";
    const scriptKey = tpl.activeFontKey ?? "alex-brush";
    const scriptScale = Math.min(1.38, getFontOpticalScale(scriptKey) * 0.96);
    const scriptText = isScriptBottom ? words[1]!.text : words[0]!.text;
    const anchorText = isScriptBottom ? words[0]!.text : words[1]!.text;
    const anchorDisplay = formatThumbText(anchorText, tpl.uppercase, tpl.capitalize);

    const anchorEl = (
      <span
        style={{
          fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
          fontWeight: baseWeight,
          fontSize: `${13.5 * s * (tpl.fontKey === "bebas" ? 1.16 : 1)}px`,
          letterSpacing: letterTrack,
          color: tpl.textColor,
          textShadow: buildTextShadow(tpl, { isActive: true }),
          lineHeight: 0.98,
        }}
        className="whitespace-nowrap"
      >
        {anchorDisplay}
      </span>
    );

    const scriptEl = (
      <span
        style={{
          fontFamily: FONT_CSS_VAR_MAP[scriptKey],
          fontWeight: clampFontWeight(scriptKey, tpl.activeFontWeight ?? 400),
          fontSize: `${14.5 * s * scriptScale}px`,
          color: tpl.scriptColor ?? "#FFFFFF",
          textShadow: buildTextShadow(tpl, { isScript: true }),
          lineHeight: 0.92,
        }}
        className={`relative z-10 whitespace-nowrap -rotate-3 ${
          isScriptBottom ? "-mt-0.5" : isTopLeft ? "-mb-0.5 -ml-1.5" : "-mb-0.5"
        }`}
      >
        {scriptText}
      </span>
    );

    return (
      <div
        className={`flex max-w-full flex-col justify-center px-1 ${
          isTopLeft ? "items-start" : "items-center"
        }`}
      >
        {isScriptBottom ? (
          <>
            {anchorEl}
            {scriptEl}
          </>
        ) : (
          <>
            {scriptEl}
            {anchorEl}
          </>
        )}
      </div>
    );
  }

  if (tpl.layoutVariant === "scale-emphasis" && words.length >= 2) {
    const heroIdx = words.findIndex((w) => w.active);
    const activeI = heroIdx >= 0 ? heroIdx : Math.floor(words.length / 2);
    const topTxt = words
      .slice(0, activeI)
      .map((w) => (tpl.uppercase ? w.text.toUpperCase() : w.text))
      .join(" ");
    const heroRaw = words[activeI]!.text;
    const heroTxt = tpl.heroUppercase || tpl.uppercase ? heroRaw.toUpperCase() : heroRaw;
    const botTxt = words
      .slice(activeI + 1)
      .map((w) => (tpl.uppercase ? w.text.toUpperCase() : w.text))
      .join(" ");
    const botKey = tpl.thirdFontKey ?? tpl.fontKey;
    const offset = tpl.heroAlign === "offset";

    return (
      <div className="flex max-w-full flex-col items-center justify-center leading-none">
        {topTxt && (
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
              fontWeight: clampFontWeight(tpl.fontKey, 700),
              fontSize: `${9 * s}px`,
              letterSpacing: letterTrack,
              color: tpl.textColor,
              textShadow: buildTextShadow(tpl),
            }}
            className={`mb-0.5 opacity-95 ${offset ? "-translate-x-2" : ""}`}
          >
            {topTxt}
          </span>
        )}
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
            fontWeight: baseWeight,
            fontSize: `${17.5 * s}px`,
            letterSpacing: letterTrack,
            color: tpl.heroColorMode === "base" ? tpl.textColor : tpl.highlightColor,
            textShadow: buildTextShadow(tpl, { isActive: true }),
          }}
          className="leading-[0.95] whitespace-nowrap"
        >
          {heroTxt}
        </span>
        {botTxt && (
          <span
            style={{
              fontFamily: FONT_CSS_VAR_MAP[botKey],
              fontWeight: clampFontWeight(botKey, 600),
              fontStyle: tpl.bottomItalic ? "italic" : "normal",
              fontSize: `${9 * s}px`,
              color: tpl.kickerColor ?? tpl.textColor,
              textShadow: buildTextShadow(tpl),
            }}
            className={`mt-0.5 opacity-95 ${offset ? "translate-x-2" : ""}`}
          >
            {botTxt}
          </span>
        )}
      </div>
    );
  }

  if (tpl.layoutVariant === "trio-lockup" && words.length >= 3) {
    const heroIsScript = Boolean(tpl.heroScript);
    const topKey = heroIsScript ? tpl.fontKey : tpl.activeFontKey ?? "allura";
    const heroKey = heroIsScript ? tpl.activeFontKey ?? "great-vibes" : tpl.fontKey;
    const botKey = tpl.thirdFontKey ?? tpl.fontKey;
    const heroScriptFlag = heroIsScript || SCRIPT_FONT_KEYS.has(heroKey);

    return (
      <div className="flex max-w-full flex-col items-center justify-center leading-none">
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[topKey],
            fontWeight: clampFontWeight(
              topKey,
              heroIsScript ? (tpl.topBold ? 700 : tpl.fontWeight) : tpl.activeFontWeight ?? 400
            ),
            fontStyle: !heroIsScript && !SCRIPT_FONT_KEYS.has(topKey) ? "italic" : "normal",
            fontSize: `${(heroIsScript ? 9.5 : 13.5) * s}px`,
            color: tpl.scriptColor ?? "#FFFFFF",
            textShadow: buildTextShadow(tpl, {
              isScript: !heroIsScript && SCRIPT_FONT_KEYS.has(topKey),
            }),
          }}
          className={`relative z-10 -mb-0.5 whitespace-nowrap ${
            heroIsScript ? "-translate-x-2.5" : "-translate-x-1.5 -rotate-2"
          }`}
        >
          {words[0]!.text}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[heroKey],
            fontWeight: clampFontWeight(
              heroKey,
              heroIsScript ? tpl.activeFontWeight ?? 400 : tpl.fontWeight
            ),
            fontStyle: tpl.italic && !heroIsScript ? "italic" : "normal",
            fontSize: `${(heroIsScript ? 20 : 13.5) * s}px`,
            color: tpl.textColor,
            textShadow: buildTextShadow(tpl, {
              isScript: heroScriptFlag,
              isActive: true,
            }),
          }}
          className="leading-[0.95] whitespace-nowrap"
        >
          {tpl.heroUppercase ? words[1]!.text.toUpperCase() : words[1]!.text}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[botKey],
            fontWeight: clampFontWeight(botKey, 600),
            fontStyle: tpl.bottomItalic ? "italic" : "normal",
            fontSize: `${8 * s}px`,
            letterSpacing: tpl.bottomTracked ? "0.14em" : undefined,
            color: tpl.kickerColor ?? "#E2E8F0",
            textShadow: buildTextShadow(tpl),
          }}
          className="mt-1 whitespace-nowrap opacity-90"
        >
          {tpl.bottomTracked ? words[2]!.text.toUpperCase() : words[2]!.text}
        </span>
      </div>
    );
  }

  if (tpl.layoutVariant === "stairs" && words.length >= 2) {
    const grow = (tpl.strokeWidthRatio ?? 0) >= 0.1;
    return (
      <div className="flex w-full max-w-[92%] flex-col gap-0.5 leading-[1.02]">
        {words.slice(0, 3).map((w, i) => {
          const isAlt = Boolean(tpl.alternateFonts && i % 2 === 1);
          const fk = isAlt ? altKey : tpl.fontKey;
          const align =
            i === 0 ? "self-start" : i === 1 ? "self-center" : "self-end";
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_CSS_VAR_MAP[fk],
                fontWeight: clampFontWeight(
                  fk,
                  isAlt ? tpl.activeFontWeight ?? tpl.fontWeight : tpl.fontWeight
                ),
                fontStyle: (isAlt ? tpl.activeItalic : tpl.italic) ? "italic" : "normal",
                color: w.active ? tpl.highlightColor : tpl.textColor,
                fontSize: `${(grow ? 9.5 + i * 2 : 11) * s}px`,
                letterSpacing: letterTrack,
                textShadow: buildTextShadow(tpl, { isActive: Boolean(w.active) }),
              }}
              className={`${align} whitespace-nowrap`}
            >
              {tpl.uppercase ? w.text.toUpperCase() : w.text}
            </span>
          );
        })}
      </div>
    );
  }

  if (tpl.layoutVariant === "scatter" && words.length >= 2) {
    const positions = [
      "-translate-x-10 -translate-y-3.5 -rotate-5",
      "translate-x-9 -translate-y-1 rotate-4",
      "-translate-x-2 translate-y-4 -rotate-2",
    ];
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        {words.slice(0, 3).map((w, i) => (
          <span
            key={i}
            style={{
              fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
              fontWeight: baseWeight,
              fontSize: `${(w.active ? 13 : 10) * s}px`,
              color: w.active ? tpl.highlightColor : tpl.textColor,
              textShadow: buildTextShadow(tpl, { isActive: Boolean(w.active) }),
            }}
            className={`absolute whitespace-nowrap ${positions[i] ?? ""}`}
          >
            {tpl.uppercase ? w.text.toUpperCase() : w.text}
          </span>
        ))}
      </div>
    );
  }

  if (tpl.layoutVariant === "editorial-split" && words.length >= 2) {
    const displayTexts = words.map((w) =>
      formatThumbText(w.text, tpl.uppercase, tpl.capitalize)
    );
    const splitIdx = Math.max(1, words.length - 1);
    return (
      <div className="flex max-w-full flex-col items-center justify-center gap-0.5 leading-tight">
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[tpl.fontKey],
            fontWeight: baseWeight,
            fontStyle: tpl.italic ? "italic" : "normal",
            fontSize: `${10.5 * s * (tpl.fontKey === "cormorant" ? 1.14 : 1)}px`,
            letterSpacing: "0.06em",
            color: tpl.textColor,
            textShadow: buildTextShadow(tpl),
          }}
          className="whitespace-nowrap opacity-95"
        >
          {displayTexts.slice(0, splitIdx).join(" ")}
        </span>
        <span
          style={{
            fontFamily: FONT_CSS_VAR_MAP[altKey],
            fontWeight: altWeight,
            fontStyle: tpl.activeItalic ? "italic" : "normal",
            fontSize: `${10 * s * (tpl.activeFontKey === "instrument-serif" || altKey === "cormorant" ? 1.2 : 1)}px`,
            letterSpacing: "0.09em",
            color: tpl.highlightColor,
            textShadow: buildTextShadow(tpl, { isActive: true }),
          }}
          className="whitespace-nowrap uppercase"
        >
          {displayTexts.slice(splitIdx).join(" ")}
        </span>
      </div>
    );
  }

  // Inline / Multi-color / Pills / Paper Tags / Glass / Underline / Hollow Outline
  const isCaptionBox =
    tpl.boxMode === "caption-pill" || tpl.boxMode === "caption-strip";

  return (
    <div
      className="flex max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-1 leading-tight"
      style={
        isCaptionBox
          ? {
              backgroundColor: tpl.boxColor ?? "rgba(15, 23, 42, 0.85)",
              border: tpl.boxBorderColor ? `1px solid ${tpl.boxBorderColor}` : undefined,
              boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
              padding: `${4.5 * s}px ${9.5 * s}px`,
              borderRadius: tpl.boxMode === "caption-strip" ? "5px" : "10px",
            }
          : undefined
      }
    >
      {words.map((w, idx) => {
        const isActive = Boolean(w.active);
        const isAlt =
          (isActive && (tpl.activeFontKey || tpl.activeItalic !== undefined)) ||
          (tpl.alternateFonts && idx % 2 === 1);
        const fk = isAlt ? altKey : tpl.fontKey;
        const wordWeight = clampFontWeight(
          fk,
          isAlt ? tpl.activeFontWeight ?? tpl.fontWeight : tpl.fontWeight
        );
        const wordItalic = isAlt ? tpl.activeItalic ?? tpl.italic : tpl.italic;
        const displayTxt = formatThumbText(w.text, tpl.uppercase, tpl.capitalize);
        const isScriptWord = SCRIPT_FONT_KEYS.has(fk);
        const optScale = isAlt
          ? Math.min(1.24, getFontOpticalScale(fk) * 0.96)
          : fk === "bebas"
            ? 1.15
            : fk === "barlow-condensed"
              ? 1.12
              : fk === "cormorant"
                ? 1.16
                : fk === "unbounded"
                  ? 0.9
                  : fk === "instrument-serif"
                    ? 1.1
                    : 1;

        let wordColor = tpl.textColor;
        let pillBg: string | undefined;
        let pillBorder: string | undefined;
        let pillShadow: string | undefined;
        let insidePill = false;

        if (tpl.boxMode === "paper-tags") {
          insidePill = true;
          pillBg = isActive ? tpl.highlightColor : tpl.boxColor ?? "#FEF3C7";
          pillBorder = `1px solid ${isActive ? "rgba(255,255,255,0.28)" : tpl.boxBorderColor ?? "rgba(255,255,255,0.5)"}`;
          pillShadow = "0 2px 6px rgba(0,0,0,0.42)";
          wordColor = isActive ? tpl.activeTextColor ?? "#FFFBEB" : tpl.textColor;
        } else if (tpl.boxMode === "per-word-glass") {
          insidePill = true;
          pillBg = isActive
            ? tpl.highlightColor
            : "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 100%)";
          pillBorder = `1px solid ${isActive ? "rgba(255,255,255,0.45)" : tpl.boxBorderColor ?? "rgba(255,255,255,0.3)"}`;
          pillShadow = "0 2px 8px rgba(0,0,0,0.28)";
          wordColor = isActive ? tpl.activeTextColor ?? "#FFFFFF" : tpl.textColor;
        } else if (isActive) {
          if (tpl.boxMode === "word-pill") {
            insidePill = true;
            pillBg = tpl.highlightColor;
            pillShadow = tpl.glowColor ? `0 0 10px ${tpl.glowColor}` : "0 2px 6px rgba(0,0,0,0.35)";
            wordColor = tpl.activeTextColor ?? "#0B0B0B";
          } else if (tpl.boxMode === "word-strike") {
            insidePill = true;
            pillBg = `linear-gradient(to top, ${tpl.highlightColor} 68%, transparent 68%)`;
            wordColor = tpl.activeTextColor ?? "#0B0B0B";
          } else if (tpl.boxMode === "active-box") {
            pillBg = tpl.boxColor ?? "rgba(59, 130, 246, 0.24)";
            pillBorder = `1.25px solid ${tpl.boxBorderColor ?? tpl.highlightColor}`;
            pillShadow = tpl.boxBorderColor ? `0 0 8px ${tpl.boxBorderColor}55` : undefined;
            wordColor = tpl.activeTextColor ?? "#FFFFFF";
          } else if (tpl.multiColors && tpl.multiColors.length > 0) {
            wordColor = tpl.multiColors[idx % tpl.multiColors.length] ?? tpl.highlightColor;
          } else {
            wordColor = tpl.activeTextColor ?? tpl.highlightColor;
          }
        } else if (tpl.boxMode === "word-pill" && tpl.secondaryBoxColor) {
          insidePill = true;
          pillBg = tpl.secondaryBoxColor;
          wordColor = tpl.secondaryTextColor ?? tpl.textColor;
          if (tpl.secondaryBorderColor) {
            pillBorder = `1px solid ${tpl.secondaryBorderColor}`;
          }
        }

        const isGradient =
          Boolean(tpl.gradientColors) &&
          tpl.boxMode !== "paper-tags" &&
          !insidePill &&
          (!tpl.textGradientActiveOnly || isActive);

        const isHollowInactive = tpl.boxMode === "word-outline" && !isActive;

        const tiltDeg = tpl.tiltAlternating ? (idx % 2 === 0 ? -3 : 2.6) : 0;
        const popScale =
          isActive && (tpl.animation === "pop" || tpl.animation === "bounce") ? 1.07 : 1;

        const transforms: string[] = [];
        if (tiltDeg !== 0) transforms.push(`rotate(${tiltDeg}deg)`);
        if (popScale !== 1) transforms.push(`scale(${popScale})`);

        return (
          <span
            key={idx}
            style={{
              fontFamily: FONT_CSS_VAR_MAP[fk],
              fontWeight: wordWeight,
              fontStyle: wordItalic ? "italic" : "normal",
              fontSize: `${11.8 * s * optScale}px`,
              letterSpacing: letterTrack,
              opacity: !isActive && tpl.dimInactiveAlpha !== undefined ? tpl.dimInactiveAlpha : 1,
              color: isHollowInactive
                ? "transparent"
                : isGradient
                  ? "transparent"
                  : wordColor,
              backgroundImage: isGradient
                ? `linear-gradient(125deg, ${tpl.gradientColors![0]}, ${tpl.gradientColors![1]})`
                : pillBg?.startsWith("linear-gradient")
                  ? pillBg
                  : undefined,
              backgroundColor:
                !isGradient && pillBg && !pillBg.startsWith("linear-gradient")
                  ? pillBg
                  : undefined,
              WebkitBackgroundClip: isGradient ? "text" : undefined,
              backgroundClip: isGradient ? "text" : undefined,
              border: pillBorder,
              boxShadow: pillShadow,
              borderRadius:
                tpl.boxMode === "word-strike"
                  ? "3px"
                  : tpl.boxMode === "paper-tags"
                    ? "4px"
                    : tpl.boxMode === "active-box"
                      ? "5px"
                      : "7px",
              padding: pillBg
                ? tpl.boxMode === "word-strike"
                  ? `0.5px ${3.5 * s}px`
                  : `${1.5 * s}px ${5 * s}px`
                : isScriptWord
                  ? `0 ${2.5 * s}px`
                  : undefined,
              borderBottom:
                isActive && tpl.boxMode === "word-underline"
                  ? `2px solid ${tpl.highlightColor}`
                  : undefined,
              WebkitTextStroke:
                tpl.boxMode === "word-outline"
                  ? isActive
                    ? `0.5px rgba(0,0,0,0.85)`
                    : `0.9px ${tpl.textColor}`
                  : undefined,
              textShadow: isGradient
                ? undefined
                : buildTextShadow(tpl, {
                    isActive,
                    isScript: isScriptWord,
                    insidePill: insidePill || isCaptionBox,
                  }),
              transform: transforms.length > 0 ? transforms.join(" ") : undefined,
            }}
            className="relative inline-block leading-tight whitespace-nowrap"
          >
            {displayTxt}
            {isActive && tpl.boxMode === "hand-underline" && (
              <HandUnderlineSvg color={tpl.highlightColor} />
            )}
            {isActive && tpl.showCursor && (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-[0.85em] w-[2px] align-middle"
                style={{ backgroundColor: tpl.highlightColor }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
