export type { LanguageGuide } from "@/content/languageData/types";
import type { LanguageGuide } from "@/content/languageData/types";
import { SOUTH_AND_WEST_LANGUAGES } from "@/content/languageData/southAndWestLanguages";
import { EAST_NORTH_AND_CLASSICAL_LANGUAGES } from "@/content/languageData/eastNorthAndClassicalLanguages";

export const LANGUAGE_GUIDES: readonly LanguageGuide[] = [
  ...SOUTH_AND_WEST_LANGUAGES,
  ...EAST_NORTH_AND_CLASSICAL_LANGUAGES,
];

const englishGuide =
  LANGUAGE_GUIDES.find((l) => l.slug === "english") ?? LANGUAGE_GUIDES[0]!;
const regionalGuides = LANGUAGE_GUIDES.filter((l) => l.slug !== "english");

/**
 * Alternates English -> Language 1 -> English -> Language 2 -> ...
 * across all 22 Indian languages supported by Sarvam saaras:v4, giving
 * each language its own luminous hero color while keeping smooth rhythm.
 */
export const HERO_SECONDS_SEQUENCE: ReadonlyArray<{
  slug: string;
  name: string;
  nativeName: string;
  word: string;
  color: string;
}> = regionalGuides.flatMap((lang) => [
  {
    slug: englishGuide.slug,
    name: englishGuide.name,
    nativeName: englishGuide.nativeName,
    word: englishGuide.secondsWord,
    color: englishGuide.heroColor,
  },
  {
    slug: lang.slug,
    name: lang.name,
    nativeName: lang.nativeName,
    word: lang.secondsWord,
    color: lang.heroColor,
  },
]);

export function findLanguageGuideBySlug(slug: string): LanguageGuide | undefined {
  return LANGUAGE_GUIDES.find((l) => l.slug === slug);
}
