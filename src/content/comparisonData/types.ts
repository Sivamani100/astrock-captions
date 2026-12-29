export type ComparisonCategory =
  | "Short-Form AI Captions"
  | "Cloud Video Editors"
  | "Podcast & Repurposing"
  | "Indian Regional & Plugins"
  | "Transcription & Subtitles"
  | "Desktop NLE Suites";

export const COMPARISON_CATEGORIES: readonly ComparisonCategory[] = [
  "Short-Form AI Captions",
  "Cloud Video Editors",
  "Podcast & Repurposing",
  "Indian Regional & Plugins",
  "Transcription & Subtitles",
  "Desktop NLE Suites",
] as const;

export type ComparisonRow = {
  aspect: string;
  ours: string;
  theirs: string;
};

export type ComparisonHighlight = {
  label: string;
  ours: string;
  theirs: string;
};

export type ComparisonDeepSection = {
  title: string;
  analysis: string;
  userBenefit: string;
};

export type ComparisonPageData = {
  slug: string;
  competitor: string;
  competitorUrl: string;
  category: ComparisonCategory;
  reviewedOn: string;
  tagline: string;
  summary: string;
  freeTierSnapshot: string;
  paidStartingAt: string;
  highlights: readonly ComparisonHighlight[];
  rows: readonly ComparisonRow[];
  deepDive: readonly ComparisonDeepSection[];
  userBenefits: readonly string[];
  chooseOursIf: readonly string[];
  chooseTheirsIf: readonly string[];
};

export const REVIEW_DATE = "29 December 2026";
