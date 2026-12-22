import type { ChunkTranscriptionResult } from "@/engine/transcribe";
import type { Word } from "@/types/caption";

export class MergeWordsError extends Error {
  public readonly chunkIndex: number;

  constructor(chunkIndex: number, message: string) {
    super(message);
    this.name = "MergeWordsError";
    this.chunkIndex = chunkIndex;
  }
}

const MIN_WORD_SPAN_SECONDS = 0.001;

export function mergeChunkWords(
  chunkResults: ChunkTranscriptionResult[],
  videoDuration: number
): Word[] {
  if (!Number.isFinite(videoDuration) || videoDuration <= 0) {
    throw new Error(`Invalid video duration (${videoDuration}) for merging words.`);
  }

  const rawWords: Array<{ text: string; start: number; end: number }> = [];

  for (const chunk of chunkResults) {
    const hasTranscriptText = chunk.transcript.trim().length > 0;
    const rawList = chunk.words ?? [];

    if (hasTranscriptText && rawList.length === 0) {
      throw new MergeWordsError(
        chunk.chunkIndex,
        `Chunk #${chunk.chunkIndex + 1} returned transcript text without word timestamps.`
      );
    }

    let timedCountInChunk = 0;

    for (const raw of rawList) {
      const text = raw.text.trim();
      if (!text) continue;

      if (raw.start === null || raw.end === null) {
        continue;
      }

      if (!Number.isFinite(raw.start) || !Number.isFinite(raw.end)) {
        continue;
      }

      timedCountInChunk += 1;

      const globalStart = chunk.offset + raw.start;
      const globalEnd = chunk.offset + raw.end;

      const clampedStart = Math.max(0, Math.min(videoDuration, globalStart));
      const clampedEnd = Math.max(0, Math.min(videoDuration, globalEnd));

      if (clampedEnd <= clampedStart) {
        continue;
      }

      rawWords.push({
        text,
        start: clampedStart,
        end: clampedEnd,
      });
    }

    if (hasTranscriptText && timedCountInChunk === 0) {
      throw new MergeWordsError(
        chunk.chunkIndex,
        `Chunk #${chunk.chunkIndex + 1} returned transcript text with no timed words.`
      );
    }
  }

  rawWords.sort((a, b) => a.start - b.start || a.end - b.end);

  const normalized: Word[] = [];
  for (let i = 0; i < rawWords.length; i++) {
    const current = rawWords[i]!;
    let start = current.start;
    let end = current.end;

    const prev = normalized[normalized.length - 1];
    if (prev && start < prev.end) {
      if (prev.end - prev.start > MIN_WORD_SPAN_SECONDS && prev.end > start) {
        // Prefer clamping previous word's end to current word's start
        if (start > prev.start) {
          prev.end = start;
        } else {
          // Both words started at the exact same timestamp; advance current start minimally
          start = Math.min(videoDuration, prev.start + MIN_WORD_SPAN_SECONDS);
          if (prev.end > start) {
            prev.end = start;
          }
        }
      } else {
        start = prev.end;
      }
    }

    if (end > videoDuration) {
      end = videoDuration;
    }

    if (start >= 0 && start < end && end <= videoDuration) {
      normalized.push({
        id: `w_${normalized.length}`,
        text: current.text,
        start,
        end,
      });
    }
  }

  return normalized;
}
