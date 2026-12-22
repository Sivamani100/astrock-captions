import { describe, expect, it, vi } from "vitest";
import { AUDIO_SAMPLE_RATE, CHUNK_HARD_LIMIT_SECONDS } from "@/config/limits";
import {
  chunkPcmSamples,
  chunkWavBuffer,
  encodeWavPcm16,
  parseWavBuffer,
} from "@/engine/chunkAudio";

function fillTone(
  samples: Int16Array,
  startSec: number,
  endSec: number,
  amplitude = 12000,
  sampleRate = AUDIO_SAMPLE_RATE
) {
  const start = Math.round(startSec * sampleRate);
  const end = Math.round(endSec * sampleRate);
  for (let i = start; i < end; i++) {
    samples[i] = Math.round(
      amplitude * Math.sin((2 * Math.PI * 440 * i) / sampleRate)
    );
  }
}

describe("parseWavBuffer and encodeWavPcm16", () => {
  it("round-trips 16 kHz mono PCM WAV and handles extra LIST/INFO chunks before data", async () => {
    const src = new Int16Array(1600);
    fillTone(src, 0, 0.1, 8000);
    const blob = encodeWavPcm16(src, AUDIO_SAMPLE_RATE, 1);
    const raw = new Uint8Array(await blob.arrayBuffer());

    // Inject a 20-byte LIST chunk right after fmt (offset 36)
    const listTag = new TextEncoder().encode("LIST");
    const listBody = new TextEncoder().encode("INFOISFT\x04\x00\x00\x00test");
    const patched = new Uint8Array(raw.length + 8 + listBody.length);
    patched.set(raw.subarray(0, 36), 0);
    patched.set(listTag, 36);
    new DataView(patched.buffer).setUint32(40, listBody.length, true);
    patched.set(listBody, 44);
    patched.set(raw.subarray(36), 44 + listBody.length);
    new DataView(patched.buffer).setUint32(4, patched.length - 8, true);

    const parsed = parseWavBuffer(patched.buffer);
    expect(parsed.sampleRate).toBe(AUDIO_SAMPLE_RATE);
    expect(parsed.channels).toBe(1);
    expect(parsed.samples.length).toBe(src.length);
    expect(Array.from(parsed.samples.subarray(0, 32))).toEqual(
      Array.from(src.subarray(0, 32))
    );
  });
});

describe("chunkPcmSamples", () => {
  it("keeps short audio (<=28s) in a single chunk with exact offset 0", async () => {
    const totalSamples = 18 * AUDIO_SAMPLE_RATE;
    const samples = new Int16Array(totalSamples);
    fillTone(samples, 0, 18);

    const chunks = chunkPcmSamples(samples, AUDIO_SAMPLE_RATE);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.index).toBe(0);
    expect(chunks[0]?.offset).toBe(0);
    expect(chunks[0]?.duration).toBe(18);

    const parsedChunk = parseWavBuffer(await chunks[0]!.wav.arrayBuffer());
    expect(parsedChunk.samples.length).toBe(totalSamples);
  });

  it("cuts at the quietest pause inside the 20-28s window with exact sample offsets and full coverage", async () => {
    const totalSec = 65;
    const samples = new Int16Array(totalSec * AUDIO_SAMPLE_RATE);
    // Loud everywhere EXCEPT a clean pause at [23.2s, 23.6s] and [47.0s, 47.4s]
    fillTone(samples, 0, 23.2);
    fillTone(samples, 23.6, 47.0);
    fillTone(samples, 47.4, 65.0);

    const chunks = chunkPcmSamples(samples, AUDIO_SAMPLE_RATE);
    expect(chunks.length).toBe(3);

    // First split must land inside the 23.2..23.6s pause
    const firstEnd = chunks[0]!.duration;
    expect(firstEnd).toBeGreaterThanOrEqual(23.15);
    expect(firstEnd).toBeLessThanOrEqual(23.65);
    expect(chunks[0]!.silentFallback).toBe(false);

    // Second split must land inside the 47.0..47.4s pause
    const secondEnd = chunks[1]!.offset + chunks[1]!.duration;
    expect(secondEnd).toBeGreaterThanOrEqual(46.95);
    expect(secondEnd).toBeLessThanOrEqual(47.45);
    expect(chunks[1]!.silentFallback).toBe(false);

    // Verify full coverage, exact offsets from sample counts, no gaps/overlaps, all < 30s
    let runningSamples = 0;
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]!;
      expect(chunk.index).toBe(i);
      expect(chunk.duration).toBeLessThan(CHUNK_HARD_LIMIT_SECONDS);
      if (i < chunks.length - 1) {
        expect(chunk.duration).toBeGreaterThanOrEqual(20);
        expect(chunk.duration).toBeLessThanOrEqual(28);
      }
      expect(chunk.offset).toBe(runningSamples / AUDIO_SAMPLE_RATE);

      const decoded = parseWavBuffer(await chunk.wav.arrayBuffer());
      expect(decoded.samples.length / AUDIO_SAMPLE_RATE).toBe(chunk.duration);
      runningSamples += decoded.samples.length;
    }

    expect(runningSamples).toBe(samples.length);
  });

  it("logs and falls back to quietest available window when there is continuous loud speech", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const totalSec = 40;
    const samples = new Int16Array(totalSec * AUDIO_SAMPLE_RATE);
    fillTone(samples, 0, totalSec, 15000);

    const chunks = chunkPcmSamples(samples, AUDIO_SAMPLE_RATE);
    expect(chunks.length).toBe(2);
    expect(chunks[0]?.silentFallback).toBe(true);
    expect(chunks[0]?.duration).toBeGreaterThanOrEqual(20);
    expect(chunks[0]?.duration).toBeLessThanOrEqual(28);
    expect(chunks[1]?.offset).toBe(chunks[0]?.duration);
    expect(chunks[0]!.duration + chunks[1]!.duration).toBe(40);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    warnSpy.mockRestore();
  });

  it("handles 5-minute audio via chunkWavBuffer with zero drift across all chunk offsets", async () => {
    const totalSamples = 300 * AUDIO_SAMPLE_RATE;
    const samples = new Int16Array(totalSamples);
    fillTone(samples, 0, 300, 10000);
    // Insert a silent gap every 25s
    for (let t = 25; t < 300; t += 25) {
      const start = Math.round((t - 0.1) * AUDIO_SAMPLE_RATE);
      const end = Math.round((t + 0.1) * AUDIO_SAMPLE_RATE);
      samples.fill(0, start, end);
    }

    const wavBlob = encodeWavPcm16(samples, AUDIO_SAMPLE_RATE, 1);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { chunks, totalDuration } = chunkWavBuffer(await wavBlob.arrayBuffer());
    warnSpy.mockRestore();

    expect(totalDuration).toBe(300);
    let expectedSamples = 0;
    for (const c of chunks) {
      expect(c.offset).toBe(expectedSamples / AUDIO_SAMPLE_RATE);
      expect(c.duration).toBeLessThan(CHUNK_HARD_LIMIT_SECONDS);
      const parsed = parseWavBuffer(await c.wav.arrayBuffer());
      expectedSamples += parsed.samples.length;
    }
    expect(expectedSamples).toBe(totalSamples);
    expect(expectedSamples / AUDIO_SAMPLE_RATE).toBe(300);
  });
});
