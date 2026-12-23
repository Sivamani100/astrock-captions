import { DEFAULT_CAPTION_FONT_FAMILY } from "@/engine/renderCaption";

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
