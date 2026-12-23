import { parseWavBuffer } from "@/engine/chunkAudio";

export type SilenceSegment = {
  id: string;
  start: number;
  end: number;
  duration: number;
  avgDb: number;
};

/**
 * Extracts normalized waveform peak bars (0..1) from an uncompressed 16-bit PCM WAV buffer.
 */
export function extractWaveformPeaks(
  wavBuffer: ArrayBuffer,
  barCount = 120
): number[] {
  if (!wavBuffer || wavBuffer.byteLength <= 44 || barCount <= 0) {
    return [];
  }

  try {
    const parsed = parseWavBuffer(wavBuffer);
    const { samples } = parsed;
    if (samples.length === 0) return [];

    const bars = new Array<number>(barCount).fill(0.06);
    const step = Math.max(1, Math.floor(samples.length / barCount));

    let maxPeak = 0.01;
    for (let i = 0; i < barCount; i++) {
      const start = i * step;
      const end = Math.min(samples.length, start + step);
      let peak = 0;
      const stride = Math.max(1, Math.floor((end - start) / 32));
      for (let j = start; j < end; j += stride) {
        const amp = Math.abs(samples[j]! / 32768);
        if (amp > peak) peak = amp;
      }
      bars[i] = peak;
      if (peak > maxPeak) maxPeak = peak;
    }

    return bars.map((v) => Math.max(0.06, Math.min(1, v / maxPeak)));
  } catch {
    return [];
  }
}

/**
 * Scans extracted 16-bit mono PCM WAV samples for continuous silent windows.
 */
export function detectSilencesFromWav(
  wavBuffer: ArrayBuffer,
  options: {
    minDurationSeconds?: number;
    thresholdDb?: number;
  } = {}
): SilenceSegment[] {
  const minDurationSeconds = options.minDurationSeconds ?? 0.6;
  const thresholdDb = options.thresholdDb ?? -38;

  if (!wavBuffer || wavBuffer.byteLength <= 44) return [];

  try {
    const parsed = parseWavBuffer(wavBuffer);
    const { samples, sampleRate } = parsed;

    const windowSamples = Math.max(160, Math.round((sampleRate * 40) / 1000)); // 40ms
    const windowDuration = windowSamples / sampleRate;
    const minSilentWindows = Math.max(
      1,
      Math.round(minDurationSeconds / windowDuration)
    );

    const segments: SilenceSegment[] = [];
    let runStartWin = -1;
    let runDbSum = 0;
    let runWinCount = 0;

    const flush = (endWin: number) => {
      if (runStartWin >= 0 && runWinCount >= minSilentWindows) {
        const start = runStartWin * windowDuration;
        const end = endWin * windowDuration;
        segments.push({
          id: `sil_${segments.length}`,
          start: Number(start.toFixed(2)),
          end: Number(end.toFixed(2)),
          duration: Number((end - start).toFixed(2)),
          avgDb: Number((runDbSum / runWinCount).toFixed(1)),
        });
      }
      runStartWin = -1;
      runDbSum = 0;
      runWinCount = 0;
    };

    const totalWindows = Math.floor(samples.length / windowSamples);
    for (let w = 0; w < totalWindows; w++) {
      const startIdx = w * windowSamples;
      let sumSq = 0;
      for (let i = 0; i < windowSamples; i++) {
        const s = samples[startIdx + i]! / 32768;
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / windowSamples);
      const db = rms > 1e-6 ? 20 * Math.log10(rms) : -96;

      if (db <= thresholdDb) {
        if (runStartWin < 0) {
          runStartWin = w;
          runDbSum = db;
          runWinCount = 1;
        } else {
          runDbSum += db;
          runWinCount += 1;
        }
      } else {
        flush(w);
      }
    }
    flush(totalWindows);

    return segments;
  } catch {
    return [];
  }
}
