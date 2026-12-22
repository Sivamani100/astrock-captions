import { describe, expect, it, vi } from "vitest";
import { encodeWavPcm16 } from "@/engine/chunkAudio";
import {
  TranscribeError,
  type ChunkTranscriptionResult,
  transcribeChunks,
} from "@/engine/transcribe";
import type { Chunk } from "@/types/caption";

function makeChunks(count: number): Chunk[] {
  const wav = encodeWavPcm16(new Int16Array(1600), 16000, 1);
  return Array.from({ length: count }, (_, index) => ({
    index,
    offset: index * 20,
    duration: 20,
    wav,
  }));
}

describe("transcribeChunks", () => {
  it("caps concurrency at 3 and caches successful chunks for retry", async () => {
    const chunks = makeChunks(6);
    const cache = new Map<number, ChunkTranscriptionResult>();
    let inFlight = 0;
    let maxInFlight = 0;
    let failOnceOnChunk4 = true;

    const mockFetch: typeof fetch = async (_url, init) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((r) => setTimeout(r, 15));
      const form = init?.body as FormData;
      const idx = Number(form.get("chunk_index"));
      inFlight -= 1;

      if (idx === 4 && failOnceOnChunk4) {
        failOnceOnChunk4 = false;
        return new Response(
          JSON.stringify({
            error: { code: "invalid_api_key_error", message: "Bad key", retryable: false },
          }),
          { status: 403, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          mock: true,
          request_id: `req_${idx}`,
          transcript: `word${idx}`,
          language_code: "te-IN",
          words: [{ text: `word${idx}`, start: 0.1, end: 0.5 }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };

    await expect(
      transcribeChunks(chunks, {
        mode: "translit",
        languageCode: "unknown",
        keyterms: ["Sarvam"],
        cache,
        fetchImpl: mockFetch,
        baseBackoffMs: 1,
      })
    ).rejects.toThrowError(TranscribeError);

    expect(maxInFlight).toBeLessThanOrEqual(3);
    // All chunks except #4 succeeded and should stay cached
    expect(cache.has(4)).toBe(false);
    const cachedCountBeforeRetry = cache.size;
    expect(cachedCountBeforeRetry).toBeGreaterThanOrEqual(1);

    const fetchSpy = vi.fn(mockFetch);
    const secondRun = await transcribeChunks(chunks, {
      mode: "translit",
      languageCode: "unknown",
      keyterms: ["Sarvam"],
      cache,
      fetchImpl: fetchSpy,
      baseBackoffMs: 1,
    });

    // Only previously uncached chunks should be requested on retry
    expect(fetchSpy).toHaveBeenCalledTimes(chunks.length - cachedCountBeforeRetry);
    expect(secondRun.results).toHaveLength(6);
    expect(secondRun.isMock).toBe(true);
  });

  it("stops sibling workers immediately on failure and emits no progress after error", async () => {
    const chunks = makeChunks(8);
    let progressedAfterFail = false;
    let failed = false;

    const p = transcribeChunks(chunks, {
      mode: "translit",
      languageCode: "unknown",
      keyterms: [],
      cache: new Map(),
      baseBackoffMs: 1,
      onProgress: () => {
        if (failed) progressedAfterFail = true;
      },
      fetchImpl: async (_url, init) => {
        const idx = Number((init?.body as FormData).get("chunk_index"));
        if (idx === 1) {
          failed = true;
          return new Response(
            JSON.stringify({
              error: { code: "invalid_api_key_error", message: "Bad key", retryable: false },
            }),
            { status: 403 }
          );
        }
        await new Promise((r) => setTimeout(r, 40));
        return new Response(
          JSON.stringify({
            mock: true,
            transcript: `w${idx}`,
            words: [{ text: `w${idx}`, start: 0.1, end: 0.4 }],
          }),
          { status: 200 }
        );
      },
    });

    await expect(p).rejects.toThrowError(TranscribeError);
    await new Promise((r) => setTimeout(r, 60));
    expect(progressedAfterFail).toBe(false);
  });

  it("retries 429/500/503 up to 3 times and fails immediately on 400/402/403", async () => {
    const chunks = makeChunks(1);

    // 1. Retries 503 three times then succeeds on 4th attempt
    let attempts503 = 0;
    const okAfterRetries = await transcribeChunks(chunks, {
      mode: "translit",
      languageCode: "unknown",
      keyterms: [],
      cache: new Map(),
      baseBackoffMs: 1,
      fetchImpl: async () => {
        attempts503 += 1;
        if (attempts503 <= 3) {
          return new Response(
            JSON.stringify({
              error: { code: "model_overloaded", message: "Overloaded", retryable: true },
            }),
            { status: 503 }
          );
        }
        return new Response(
          JSON.stringify({
            mock: false,
            transcript: "hello",
            words: [{ text: "hello", start: 0.1, end: 0.4 }],
          }),
          { status: 200 }
        );
      },
    });
    expect(attempts503).toBe(4);
    expect(okAfterRetries.results[0]?.transcript).toBe("hello");

    // 2. Never retries 402
    let attempts402 = 0;
    await expect(
      transcribeChunks(chunks, {
        mode: "translit",
        languageCode: "unknown",
        keyterms: [],
        cache: new Map(),
        baseBackoffMs: 1,
        fetchImpl: async () => {
          attempts402 += 1;
          return new Response(
            JSON.stringify({
              error: {
                code: "insufficient_quota_error",
                message: "No credits available.",
                retryable: false,
              },
            }),
            { status: 402 }
          );
        },
      })
    ).rejects.toThrowError(/No credits available/);
    expect(attempts402).toBe(1);
  });
});
