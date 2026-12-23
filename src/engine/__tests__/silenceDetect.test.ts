import { describe, expect, it } from "vitest";
import { detectSilencesFromWav, extractWaveformPeaks } from "@/engine/silenceDetect";

function makePcmWav(chunks: Array<{ durationSec: number; amplitude: number }>, sampleRate = 16000): ArrayBuffer {
  const totalSamples = chunks.reduce((s, c) => s + Math.round(c.durationSec * sampleRate), 0);
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  let cursor = 0;
  for (const seg of chunks) {
    const count = Math.round(seg.durationSec * sampleRate);
    for (let i = 0; i < count; i++) {
      const val = Math.round(Math.sin((i / sampleRate) * 440 * Math.PI * 2) * seg.amplitude * 32000);
      view.setInt16(44 + cursor * 2, Math.max(-32767, Math.min(32767, val)), true);
      cursor += 1;
    }
  }
  return buffer;
}

describe("silenceDetect & waveform", () => {
  it("extracts normalized waveform bars cleanly from PCM WAV", () => {
    const wav = makePcmWav([
      { durationSec: 1.0, amplitude: 0.8 },
      { durationSec: 1.0, amplitude: 0.0 },
      { durationSec: 1.0, amplitude: 0.4 },
    ]);
    const peaks = extractWaveformPeaks(wav, 30);
    expect(peaks).toHaveLength(30);
    expect(peaks[2]).toBeGreaterThan(0.7);
    expect(peaks[14]).toBeCloseTo(0.06, 2);
  });

  it("detects silent windows matching minimum duration and threshold", () => {
    const wav = makePcmWav([
      { durationSec: 1.0, amplitude: 0.7 },
      { durationSec: 1.2, amplitude: 0.001 },
      { durationSec: 0.8, amplitude: 0.6 },
    ]);
    const silences = detectSilencesFromWav(wav, {
      minDurationSeconds: 0.6,
      thresholdDb: -38,
    });
    expect(silences).toHaveLength(1);
    expect(silences[0]!.start).toBeGreaterThanOrEqual(0.9);
    expect(silences[0]!.duration).toBeGreaterThanOrEqual(1.0);
  });
});
