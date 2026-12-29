import { INDIAN_TRANSCRIPTION_AND_NLE_COMPARISONS } from "./comparisonData/indianTranscriptionAndNle";
import { PODCAST_AND_REPURPOSING_COMPARISONS } from "./comparisonData/podcastAndRepurposing";
import { SHORT_FORM_AND_CLOUD_COMPARISONS } from "./comparisonData/shortFormAndCloud";
import type { ComparisonPageData } from "./comparisonData/types";

export {
  COMPARISON_CATEGORIES,
  REVIEW_DATE,
  type ComparisonCategory,
  type ComparisonDeepSection,
  type ComparisonHighlight,
  type ComparisonPageData,
  type ComparisonRow,
} from "./comparisonData/types";

export const COMPARISONS: readonly ComparisonPageData[] = [
  ...SHORT_FORM_AND_CLOUD_COMPARISONS,
  ...PODCAST_AND_REPURPOSING_COMPARISONS,
  ...INDIAN_TRANSCRIPTION_AND_NLE_COMPARISONS,
];

export function findComparisonBySlug(slug: string): ComparisonPageData | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}
