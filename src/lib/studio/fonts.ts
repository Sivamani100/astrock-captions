export const DEFAULT_CAPTION_FONT_FAMILY =
  '"Noto Sans", "Noto Sans Telugu", "Noto Sans Devanagari", "Noto Sans Tamil", system-ui, sans-serif';

export type CaptionFontKey =
  | "noto"
  | "montserrat"
  | "outfit"
  | "poppins"
  | "anton"
  | "archivo-black"
  | "luckiest-guy"
  | "bangers"
  | "chewy"
  | "russo-one"
  | "bricolage"
  | "bebas"
  | "oswald"
  | "syne"
  | "space"
  | "jetbrains"
  | "space-mono"
  | "instrument-serif"
  | "playfair"
  | "alfa-slab"
  | "caveat"
  | "alex-brush"
  | "allura"
  | "great-vibes"
  | "dancing-script"
  | "satisfy"
  | "allison"
  | "imperial-script";

export type StudioFontMeta = {
  key: CaptionFontKey;
  label: string;
  group: "Sans Serif" | "Display & Punch" | "Serif & Slab" | "Handwriting & Script" | "Monospace";
  cssVar: string;
};

export const STUDIO_FONT_CATALOG: readonly StudioFontMeta[] = [
  { key: "montserrat", label: "Montserrat", group: "Sans Serif", cssVar: "--font-montserrat" },
  { key: "poppins", label: "Poppins", group: "Sans Serif", cssVar: "--font-poppins" },
  { key: "outfit", label: "Outfit", group: "Sans Serif", cssVar: "--font-outfit" },
  { key: "bricolage", label: "Bricolage Grotesque", group: "Sans Serif", cssVar: "--font-bricolage" },
  { key: "syne", label: "Syne", group: "Sans Serif", cssVar: "--font-syne" },
  { key: "space", label: "Space Grotesk", group: "Sans Serif", cssVar: "--font-space-grotesk" },
  { key: "noto", label: "Noto Sans (Latin + Indic)", group: "Sans Serif", cssVar: "--font-noto-sans" },

  { key: "luckiest-guy", label: "Luckiest Guy", group: "Display & Punch", cssVar: "--font-luckiest-guy" },
  { key: "archivo-black", label: "Archivo Black", group: "Display & Punch", cssVar: "--font-archivo-black" },
  { key: "anton", label: "Anton", group: "Display & Punch", cssVar: "--font-anton" },
  { key: "bebas", label: "Bebas Neue", group: "Display & Punch", cssVar: "--font-bebas" },
  { key: "oswald", label: "Oswald", group: "Display & Punch", cssVar: "--font-oswald" },
  { key: "bangers", label: "Bangers", group: "Display & Punch", cssVar: "--font-bangers" },
  { key: "russo-one", label: "Russo One", group: "Display & Punch", cssVar: "--font-russo-one" },
  { key: "chewy", label: "Chewy", group: "Display & Punch", cssVar: "--font-chewy" },

  { key: "playfair", label: "Playfair Display", group: "Serif & Slab", cssVar: "--font-playfair" },
  { key: "instrument-serif", label: "Instrument Serif", group: "Serif & Slab", cssVar: "--font-instrument-serif" },
  { key: "alfa-slab", label: "Alfa Slab One", group: "Serif & Slab", cssVar: "--font-alfa-slab" },

  { key: "alex-brush", label: "Alex Brush", group: "Handwriting & Script", cssVar: "--font-alex-brush" },
  { key: "allura", label: "Allura", group: "Handwriting & Script", cssVar: "--font-allura" },
  { key: "great-vibes", label: "Great Vibes", group: "Handwriting & Script", cssVar: "--font-great-vibes" },
  { key: "imperial-script", label: "Imperial Script", group: "Handwriting & Script", cssVar: "--font-imperial-script" },
  { key: "dancing-script", label: "Dancing Script", group: "Handwriting & Script", cssVar: "--font-dancing-script" },
  { key: "satisfy", label: "Satisfy", group: "Handwriting & Script", cssVar: "--font-satisfy" },
  { key: "allison", label: "Allison", group: "Handwriting & Script", cssVar: "--font-allison" },
  { key: "caveat", label: "Caveat Marker", group: "Handwriting & Script", cssVar: "--font-caveat" },

  { key: "jetbrains", label: "JetBrains Mono", group: "Monospace", cssVar: "--font-jetbrains-mono" },
  { key: "space-mono", label: "Space Mono", group: "Monospace", cssVar: "--font-space-mono" },
] as const;

/**
 * Exact weights loaded in `src/app/layout.tsx` via `next/font/google`.
 * Clamping prevents browsers from synthesizing blurry faux-bold strokes.
 */
export const FONT_AVAILABLE_WEIGHTS: Record<CaptionFontKey, readonly number[]> = {
  noto: [400, 500, 600, 700, 800],
  montserrat: [600, 700, 800, 900],
  outfit: [600, 700, 800],
  poppins: [400, 500, 600, 700, 800],
  anton: [400],
  "archivo-black": [400],
  "luckiest-guy": [400],
  bangers: [400],
  chewy: [400],
  "russo-one": [400],
  bricolage: [400, 500, 600, 700, 800],
  bebas: [400],
  oswald: [500, 600, 700],
  syne: [600, 700, 800],
  space: [500, 700],
  jetbrains: [400, 500, 600, 700],
  "space-mono": [400, 700],
  "instrument-serif": [400],
  playfair: [400, 500, 600, 700, 800],
  "alfa-slab": [400],
  caveat: [600, 700],
  "alex-brush": [400],
  allura: [400],
  "great-vibes": [400],
  "dancing-script": [600, 700],
  satisfy: [400],
  allison: [400],
  "imperial-script": [400],
};

export const SCRIPT_FONT_KEYS: ReadonlySet<CaptionFontKey> = new Set<CaptionFontKey>([
  "alex-brush",
  "allura",
  "great-vibes",
  "imperial-script",
  "allison",
  "satisfy",
  "dancing-script",
  "caveat",
]);

/**
 * Optical scale multiplier so delicate scripts & condensed display faces match
 * standard sans-serif cap heights visually.
 */
export function getFontOpticalScale(key: CaptionFontKey | undefined): number {
  switch (key) {
    case "allison":
      return 1.56;
    case "alex-brush":
    case "allura":
    case "great-vibes":
    case "imperial-script":
      return 1.46;
    case "satisfy":
    case "dancing-script":
    case "caveat":
      return 1.24;
    case "bebas":
      return 1.18;
    case "anton":
    case "instrument-serif":
      return 1.12;
    case "playfair":
      return 1.06;
    default:
      return 1;
  }
}

/**
 * Returns the nearest actually-loaded weight for `key` so Canvas and DOM
 * never render distorted faux-bold glyphs.
 */
export function clampFontWeight(
  key: CaptionFontKey | undefined,
  desiredWeight: number
): number {
  const safeDesired = Number.isFinite(desiredWeight) ? desiredWeight : 700;
  const available = key ? FONT_AVAILABLE_WEIGHTS[key] : undefined;
  if (!available || available.length === 0) return safeDesired;
  if (available.includes(safeDesired)) return safeDesired;
  let best = available[0]!;
  let bestDist = Math.abs(best - safeDesired);
  for (let i = 1; i < available.length; i++) {
    const candidate = available[i]!;
    const dist = Math.abs(candidate - safeDesired);
    if (dist < bestDist || (dist === bestDist && candidate > best)) {
      best = candidate;
      bestDist = dist;
    }
  }
  return best;
}

export const FONT_CSS_VAR_MAP: Record<CaptionFontKey, string> = STUDIO_FONT_CATALOG.reduce(
  (acc, item) => {
    const suffix =
      item.group === "Serif & Slab"
        ? "var(--font-noto-sans), Georgia, serif"
        : item.group === "Monospace"
          ? "var(--font-noto-sans), monospace"
          : item.group === "Handwriting & Script"
            ? "var(--font-noto-sans), cursive"
            : "var(--font-noto-sans), sans-serif";
    acc[item.key] = `var(${item.cssVar}), ${suffix}`;
    return acc;
  },
  {} as Record<CaptionFontKey, string>
);

export type ResolvedStudioFonts = {
  fallbackFamily: string;
  fontMap: Partial<Record<CaptionFontKey, string>>;
};

/**
 * Resolves Next.js loaded webfont CSS variables on documentElement into concrete
 * canvas font stacks covering Latin display, brush/script calligraphy, Telugu, Hindi, and Tamil.
 */
export function resolveStudioFontFamilies(): ResolvedStudioFonts {
  if (typeof document === "undefined" || typeof getComputedStyle !== "function") {
    return {
      fallbackFamily: DEFAULT_CAPTION_FONT_FAMILY,
      fontMap: {},
    };
  }

  const rootStyles = getComputedStyle(document.documentElement);
  const readVar = (name: string) => rootStyles.getPropertyValue(name).trim();
  const indicChain = [
    readVar("--font-noto-sans"),
    readVar("--font-noto-telugu"),
    readVar("--font-noto-devanagari"),
    readVar("--font-noto-tamil"),
  ]
    .filter(Boolean)
    .join(", ");

  const fallbackFamily = indicChain
    ? `${indicChain}, system-ui, sans-serif`
    : DEFAULT_CAPTION_FONT_FAMILY;

  const fontMap: Partial<Record<CaptionFontKey, string>> = {};
  for (const meta of STUDIO_FONT_CATALOG) {
    if (meta.key === "noto") {
      fontMap.noto = fallbackFamily;
      continue;
    }
    const val = readVar(meta.cssVar);
    fontMap[meta.key] = val ? `${val}, ${fallbackFamily}` : fallbackFamily;
  }

  return {
    fallbackFamily,
    fontMap,
  };
}

/**
 * Explicitly triggers loading of specific webfonts via the CSS Font Loading API
 * so Canvas draws with true display/script glyphs on the very first frame.
 */
export async function preloadCaptionFonts(
  fontKeys: readonly (CaptionFontKey | undefined)[],
  fontMap?: Partial<Record<CaptionFontKey, string>>
): Promise<void> {
  if (typeof document === "undefined" || !document.fonts?.load) return;
  const resolved = fontMap ?? resolveStudioFontFamilies().fontMap;
  const uniqueKeys = new Set<CaptionFontKey>();
  for (const k of fontKeys) {
    if (k) uniqueKeys.add(k);
  }
  const tasks: Promise<unknown>[] = [];
  for (const key of uniqueKeys) {
    const family = resolved[key];
    if (!family) continue;
    const weights = FONT_AVAILABLE_WEIGHTS[key] ?? [400, 700];
    const targetWeights =
      weights.length <= 2 ? weights : [weights[0]!, weights[weights.length - 1]!];
    for (const w of targetWeights) {
      tasks.push(document.fonts.load(`${w} 32px ${family}`).catch(() => undefined));
      if (key === "playfair" || key === "instrument-serif" || key === "montserrat") {
        tasks.push(
          document.fonts.load(`italic ${w} 32px ${family}`).catch(() => undefined)
        );
      }
    }
  }
  await Promise.all(tasks);
}
