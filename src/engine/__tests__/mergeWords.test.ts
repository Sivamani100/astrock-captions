import { describe, expect, it } from "vitest";
import { MergeWordsError, mergeChunkWords } from "@/engine/mergeWords";
import type { ChunkTranscriptionResult } from "@/engine/transcribe";

function makeResult(
  partial: Partial<ChunkTranscriptionResult> & { chunkIndex: number; offset: number }
): ChunkTranscriptionResult {
  return {
    duration: 20,
    mock: false,
    requestId: "req_1",
    transcript: "",
    languageCode: "te-IN",
    words: [],
    ...partial,
  };
}

describe("mergeChunkWords", () => {
  it("applies exact chunk offsets, trims whitespace, drops empty words, and sorts by start", () => {
    const words = mergeChunkWords(
      [
        makeResult({
          chunkIndex: 1,
          offset: 23.45,
          transcript: "world again",
          words: [
            { text: " again ", start: 1.2, end: 1.6 },
            { text: "   ", start: 0.8, end: 0.9 },
            { text: " world ", start: 0.1, end: 0.5 },
          ],
        }),
        makeResult({
          chunkIndex: 0,
          offset: 0,
          transcript: "hello",
          words: [{ text: " hello ", start: 0.2, end: 0.7 }],
        }),
      ],
      30
    );

    expect(words.map((w) => w.text)).toEqual(["hello", "world", "again"]);
    expect(words[0]).toMatchObject({ start: 0.2, end: 0.7 });
    expect(words[1]!.start).toBeCloseTo(23.55, 6);
    expect(words[1]!.end).toBeCloseTo(23.95, 6);
    expect(words[2]!.start).toBeCloseTo(24.65, 6);
    expect(words[2]!.end).toBeCloseTo(25.05, 6);
  });

  it("fixes overlapping word ends and enforces 0 <= start < end <= videoDuration", () => {
    const words = mergeChunkWords(
      [
        makeResult({
          chunkIndex: 0,
          offset: 0,
          transcript: "a b c d",
          words: [
            { text: "a", start: -0.5, end: 1.4 },
            { text: "b", start: 1.0, end: 2.2 },
            { text: "c", start: 1.0, end: 2.5 },
            { text: "d", start: 9.5, end: 11.2 },
            { text: "outOfBounds", start: 10.5, end: 11.0 },
          ],
        }),
      ],
      10
    );

    expect(words.map((w) => w.text)).toEqual(["a", "b", "c", "d"]);
    for (let i = 0; i < words.length; i++) {
      const w = words[i]!;
      expect(w.start).toBeGreaterThanOrEqual(0);
      expect(w.start).toBeLessThan(w.end);
      expect(w.end).toBeLessThanOrEqual(10);
      if (i > 0) {
        expect(words[i - 1]!.end).toBeLessThanOrEqual(w.start);
      }
    }
    expect(words[0]!.end).toBe(1.0);
    expect(words[3]!.end).toBe(10);
  });

  it("allows silent chunks with no text and no words", () => {
    const words = mergeChunkWords(
      [
        makeResult({ chunkIndex: 0, offset: 0, transcript: "", words: [] }),
        makeResult({
          chunkIndex: 1,
          offset: 22,
          transcript: "spoken",
          words: [{ text: "spoken", start: 0.5, end: 1.0 }],
        }),
      ],
      30
    );

    expect(words).toHaveLength(1);
    expect(words[0]!.text).toBe("spoken");
    expect(words[0]!.start).toBe(22.5);
  });

  it("throws MergeWordsError if a chunk returns transcript text without word timestamps", () => {
    expect(() =>
      mergeChunkWords(
        [
          makeResult({
            chunkIndex: 2,
            offset: 45,
            transcript: "Some spoken words",
            words: [],
          }),
        ],
        60
      )
    ).toThrowError(MergeWordsError);

    expect(() =>
      mergeChunkWords(
        [
          makeResult({
            chunkIndex: 1,
            offset: 22,
            transcript: "Untimed only",
            words: [{ text: "Untimed", start: null, end: null }],
          }),
        ],
        40
      )
    ).toThrowError(/Chunk #2/);
  });
});
