import type { LanguageCode } from "@/types/caption";

export type LanguageGuide = {
  slug: string;
  name: string;
  nativeName: string;
  code: string;
  bcp47: Exclude<LanguageCode, "unknown">;
  scriptName: string;
  family: string;
  region: string;
  secondsWord: string;
  heroColor: string;
  headline: string;
  overview: string;
  highlights: ReadonlyArray<{
    label: string;
    value: string;
    detail: string;
  }>;
  examples: {
    roman: string;
    mixed: string;
    native: string;
  };
  specs: ReadonlyArray<{
    aspect: string;
    detail: string;
  }>;
  deepDive: ReadonlyArray<{
    title: string;
    body: string;
  }>;
  tips: readonly string[];
  faq: ReadonlyArray<{
    question: string;
    answer: string;
  }>;
};
