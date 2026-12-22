import {
  AUDIO_BITS_PER_SAMPLE,
  AUDIO_CHANNELS,
  AUDIO_SAMPLE_RATE,
  CHUNK_HARD_LIMIT_SECONDS,
  CHUNK_MAX_SECONDS,
  CHUNK_MIN_SECONDS,
  CHUNK_RMS_WINDOW_MS,
} from "@/config/limits";
import type { Chunk } from "@/types/caption";

export type ParsedWav = {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  samples: Int16Array;
  duration: number;
};

export type ChunkAudioOptions = {
  minSeconds?: number;
  maxSeconds?: number;
  windowMs?: number;
  quietRmsThreshold?: number;
};

// RMS of -35 dBFS normalized PCM corresponds to ~0.01778
const DEFAULT_QUIET_RMS_THRESHOLD = Math.pow(10, -35 / 20);
const STEP_MS = 10;

export function parseWavBuffer(buffer: ArrayBuffer): ParsedWav {
  if (buffer.byteLength < 44) {
    throw new Error("Invalid WAV file: buffer shorter than 44 bytes.");
  }

  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const readTag = (offset: number) =>
    String.fromCharCode(
      bytes[offset] ?? 0,
      bytes[offset + 1] ?? 0,
      bytes[offset + 2] ?? 0,
      bytes[offset + 3] ?? 0
    );

  if (readTag(0) !== "RIFF" || readTag(8) !== "WAVE") {
    throw new Error("Invalid WAV file: missing RIFF/WAVE header.");
  }

  let audioFormat = 0;
  let channels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= buffer.byteLength) {
    const chunkId = readTag(offset);
    const chunkSize = view.getUint32(offset + 4, true);
    const payloadStart = offset + 8;
    const clampedSize = Math.min(chunkSize, buffer.byteLength - payloadStart);

    if (chunkId === "fmt " && clampedSize >= 16) {
      audioFormat = view.getUint16(payloadStart, true);
      channels = view.getUint16(payloadStart + 2, true);
      sampleRate = view.getUint32(payloadStart + 4, true);
      bitsPerSample = view.getUint16(payloadStart + 14, true);
    } else if (chunkId === "data") {
      dataOffset = payloadStart;
      dataSize = clampedSize;
      break;
    }

    offset = payloadStart + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0) {
    throw new Error("Invalid WAV file: missing data chunk.");
  }
  if (audioFormat !== 1) {
    throw new Error(`Unsupported WAV format (${audioFormat}); expected PCM (1).`);
  }
  if (bitsPerSample !== AUDIO_BITS_PER_SAMPLE) {
    throw new Error(
      `Unsupported WAV bit depth (${bitsPerSample}); expected ${AUDIO_BITS_PER_SAMPLE}-bit.`
    );
  }
  if (channels !== AUDIO_CHANNELS) {
    throw new Error(
      `Unsupported WAV channels (${channels}); expected mono (${AUDIO_CHANNELS}).`
    );
  }
  if (sampleRate <= 0) {
    throw new Error(`Invalid WAV sample rate (${sampleRate}).`);
  }

  const sampleCount = Math.floor(dataSize / 2);
  const samples = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = view.getInt16(dataOffset + i * 2, true);
  }

  return {
    sampleRate,
    channels,
    bitsPerSample,
    samples,
    duration: sampleCount / sampleRate,
  };
}

export function encodeWavPcm16(
  samples: Int16Array,
  sampleRate = AUDIO_SAMPLE_RATE,
  channels = AUDIO_CHANNELS
): Blob {
  const byteLength = 44 + samples.length * 2;
  const buffer = new ArrayBuffer(byteLength);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, byteLength - 8, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // audioFormat = PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * 2, true); // byteRate
  view.setUint16(32, channels * 2, true); // blockAlign
  view.setUint16(34, 16, true); // bitsPerSample
  writeAscii(36, "data");
  view.setUint32(40, samples.length * 2, true);

  for (let i = 0; i < samples.length; i++) {
    view.setInt16(44 + i * 2, samples[i] ?? 0, true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function computeWindowRms(
  samples: Int16Array,
  startSample: number,
  endSample: number
): number {
  const count = endSample - startSample;
  if (count <= 0) return 0;
  let sumSq = 0;
  for (let i = startSample; i < endSample; i++) {
    const normalized = (samples[i] ?? 0) / 32768;
    sumSq += normalized * normalized;
  }
  return Math.sqrt(sumSq / count);
}

function rmsToDb(rms: number): number {
  if (rms <= 1e-7) return -140;
  return 20 * Math.log10(rms);
}

function findQuietestSplitSample(
  samples: Int16Array,
  minCutSample: number,
  maxCutSample: number,
  windowSamples: number,
  stepSamples: number
): { splitSample: number; rms: number } {
  const halfWindow = Math.floor(windowSamples / 2);
  let bestMidSample = Math.floor((minCutSample + maxCutSample) / 2);
  let bestRms = Number.POSITIVE_INFINITY;

  for (let center = minCutSample; center <= maxCutSample; center += stepSamples) {
    const winStart = Math.max(0, center - halfWindow);
    const winEnd = Math.min(samples.length, winStart + windowSamples);
    const rms = computeWindowRms(samples, winStart, winEnd);
    if (rms < bestRms) {
      bestRms = rms;
      bestMidSample = center;
    }
  }

  // Always check the exact upper boundary as well
  const lastWinStart = Math.max(0, maxCutSample - halfWindow);
  const lastWinEnd = Math.min(samples.length, lastWinStart + windowSamples);
  const lastRms = computeWindowRms(samples, lastWinStart, lastWinEnd);
  if (lastRms < bestRms) {
    bestRms = lastRms;
    bestMidSample = maxCutSample;
  }

  return {
    splitSample: Math.max(minCutSample, Math.min(maxCutSample, bestMidSample)),
    rms: Number.isFinite(bestRms) ? bestRms : 0,
  };
}

export function chunkPcmSamples(
  samples: Int16Array,
  sampleRate: number,
  options: ChunkAudioOptions = {}
): Chunk[] {
  if (samples.length === 0) {
    return [];
  }

  const minSeconds = options.minSeconds ?? CHUNK_MIN_SECONDS;
  const maxSeconds = options.maxSeconds ?? CHUNK_MAX_SECONDS;
  const windowMs = options.windowMs ?? CHUNK_RMS_WINDOW_MS;
  const quietRmsThreshold =
    options.quietRmsThreshold ?? DEFAULT_QUIET_RMS_THRESHOLD;

  if (maxSeconds >= CHUNK_HARD_LIMIT_SECONDS) {
    throw new Error(
      `Chunk maxSeconds (${maxSeconds}) must stay under ${CHUNK_HARD_LIMIT_SECONDS}s.`
    );
  }

  const minSamples = Math.round(minSeconds * sampleRate);
  const maxSamples = Math.round(maxSeconds * sampleRate);
  const windowSamples = Math.max(1, Math.round((windowMs / 1000) * sampleRate));
  const stepSamples = Math.max(1, Math.round((STEP_MS / 1000) * sampleRate));

  const chunks: Chunk[] = [];
  let startSample = 0;
  let index = 0;

  while (startSample < samples.length) {
    const remaining = samples.length - startSample;

    if (remaining <= maxSamples) {
      const slice = samples.subarray(startSample, samples.length);
      chunks.push({
        index,
        offset: startSample / sampleRate,
        duration: slice.length / sampleRate,
        wav: encodeWavPcm16(slice, sampleRate, AUDIO_CHANNELS),
      });
      break;
    }

    const minCutSample = startSample + minSamples;
    const maxCutSample = Math.min(samples.length - 1, startSample + maxSamples);

    const { splitSample, rms } = findQuietestSplitSample(
      samples,
      minCutSample,
      maxCutSample,
      windowSamples,
      stepSamples
    );

    const rmsDb = rmsToDb(rms);
    const silentFallback = rms > quietRmsThreshold;
    if (silentFallback) {
      console.warn(
        `[chunkAudio] No quiet pause found for chunk ${index} in [${(
          minCutSample / sampleRate
        ).toFixed(2)}s, ${(maxCutSample / sampleRate).toFixed(
          2
        )}s]; cut at quietest window (${rmsDb.toFixed(1)} dBFS) at ${(
          splitSample / sampleRate
        ).toFixed(3)}s.`
      );
    }

    const slice = samples.subarray(startSample, splitSample);
    chunks.push({
      index,
      offset: startSample / sampleRate,
      duration: slice.length / sampleRate,
      wav: encodeWavPcm16(slice, sampleRate, AUDIO_CHANNELS),
      rmsDb: Number(rmsDb.toFixed(1)),
      silentFallback,
    });

    startSample = splitSample;
    index += 1;
  }

  return chunks;
}

export function chunkWavBuffer(
  wavBuffer: ArrayBuffer,
  options: ChunkAudioOptions = {}
): { chunks: Chunk[]; totalDuration: number; sampleRate: number } {
  const parsed = parseWavBuffer(wavBuffer);
  const chunks = chunkPcmSamples(parsed.samples, parsed.sampleRate, options);
  return {
    chunks,
    totalDuration: parsed.duration,
    sampleRate: parsed.sampleRate,
  };
}
