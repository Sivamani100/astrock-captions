import {
  DEFAULT_GROUPING_CONFIG,
  GROUPING_MAX_WORDS,
  GROUPING_MIN_WORDS,
} from "@/config/limits";
import type { Caption, GroupingConfig, Word } from "@/types/caption";

export type GroupingOverrides = {
  forcedSplits: ReadonlySet<string>;
  forcedJoins: ReadonlySet<string>;
};

const SENTENCE_END_REGEX = /[.?!।]$/;

export function sanitizeGroupingConfig(
  config: Partial<GroupingConfig> = {}
): GroupingConfig {
  const maxWordsRaw = config.maxWords ?? DEFAULT_GROUPING_CONFIG.maxWords;
  const maxCharsRaw = config.maxChars ?? DEFAULT_GROUPING_CONFIG.maxChars;
  const maxPauseRaw =
    config.maxPauseSeconds ?? DEFAULT_GROUPING_CONFIG.maxPauseSeconds;
  const maxDurRaw =
    config.maxDurationSeconds ?? DEFAULT_GROUPING_CONFIG.maxDurationSeconds;

  return {
    maxWords: Math.max(
      GROUPING_MIN_WORDS,
      Math.min(GROUPING_MAX_WORDS, Math.round(maxWordsRaw))
    ),
    maxChars: Math.max(1, Math.round(maxCharsRaw)),
    maxPauseSeconds: Math.max(0, maxPauseRaw),
    maxDurationSeconds: Math.max(0.2, maxDurRaw),
  };
}

export function groupWordsIntoCaptions(
  words: readonly Word[],
  rawConfig: GroupingConfig = DEFAULT_GROUPING_CONFIG,
  overrides?: GroupingOverrides
): Caption[] {
  const config = sanitizeGroupingConfig(rawConfig);
  const captions: Caption[] = [];

  let currentWords: Word[] = [];
  let currentChars = 0;

  const flushCaption = () => {
    if (currentWords.length === 0) return;
    const first = currentWords[0]!;
    const last = currentWords[currentWords.length - 1]!;
    captions.push({
      id: `cap_${captions.length}_${first.id}`,
      words: currentWords,
      start: first.start,
      end: last.end,
    });
    currentWords = [];
    currentChars = 0;
  };

  for (const rawWord of words) {
    const trimmed = rawWord.text.trim();
    if (!trimmed) continue;
    const word: Word =
      trimmed === rawWord.text ? rawWord : { ...rawWord, text: trimmed };

    if (currentWords.length === 0) {
      currentWords.push(word);
      currentChars = word.text.length;
      continue;
    }

    const firstWord = currentWords[0]!;
    const prevWord = currentWords[currentWords.length - 1]!;

    const forcedSplit = overrides?.forcedSplits.has(word.id) ?? false;
    const forcedJoin = overrides?.forcedJoins.has(word.id) ?? false;

    let shouldSplit = false;

    if (forcedSplit) {
      shouldSplit = true;
    } else if (!forcedJoin) {
      const exceedsWordCount = currentWords.length >= config.maxWords;
      const exceedsCharLimit =
        currentChars + 1 + word.text.length > config.maxChars;
      const exceedsPause = word.start - prevWord.end > config.maxPauseSeconds;
      const prevEndedSentence = SENTENCE_END_REGEX.test(prevWord.text);
      const exceedsDuration =
        word.end - firstWord.start > config.maxDurationSeconds;

      shouldSplit =
        exceedsWordCount ||
        exceedsCharLimit ||
        exceedsPause ||
        prevEndedSentence ||
        exceedsDuration;
    }

    if (shouldSplit) {
      flushCaption();
      currentWords.push(word);
      currentChars = word.text.length;
    } else {
      currentWords.push(word);
      currentChars += 1 + word.text.length;
    }
  }

  flushCaption();
  return captions;
}

/**
 * Binary search for the caption active at `time` (`caption.start <= time < caption.end`).
 */
export function findActiveCaption(
  captions: readonly Caption[],
  time: number
): Caption | null {
  if (captions.length === 0 || !Number.isFinite(time) || time < 0) {
    return null;
  }

  let lo = 0;
  let hi = captions.length - 1;
  let candidateIdx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const cap = captions[mid]!;
    if (cap.start <= time) {
      candidateIdx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (candidateIdx < 0) return null;
  const candidate = captions[candidateIdx]!;
  return time < candidate.end ? candidate : null;
}

/**
 * Binary search for the active word index within a caption.
 * Matches `start <= t < end`, and keeps the previous word highlighted during a short
 * gap inside the caption (`prev.end <= t < next.start`). Returns -1 outside the caption.
 */
export function findActiveWordIndex(
  words: readonly Word[],
  time: number
): number {
  if (words.length === 0 || !Number.isFinite(time) || time < words[0]!.start) {
    return -1;
  }

  const lastWord = words[words.length - 1]!;
  if (time >= lastWord.end) {
    return -1;
  }

  let lo = 0;
  let hi = words.length - 1;
  let candidateIdx = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const w = words[mid]!;
    if (w.start <= time) {
      candidateIdx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return candidateIdx;
}
