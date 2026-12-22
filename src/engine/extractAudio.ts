import { FFmpeg, FFFSType } from "@ffmpeg/ffmpeg";
import {
  AUDIO_CHANNELS,
  AUDIO_SAMPLE_RATE,
} from "@/config/limits";

export type ExtractAudioProgress = {
  progress: number; // 0 to 1
  message: string;
};

export type ExtractAudioResult = {
  wavBuffer: ArrayBuffer;
  wavBlob: Blob;
  duration: number;
  audioOffsetSeconds: number;
};

export class AudioExtractionError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AudioExtractionError";
    this.code = code;
  }
}

type FFprobeStream = {
  codec_type?: string;
  start_time?: string;
  duration?: string;
};

type FFprobeResult = {
  streams?: FFprobeStream[];
};

const FFMPEG_ASSETS = {
  classWorkerURL: "/ffmpeg/worker.js",
  coreURL: "/ffmpeg/ffmpeg-core.js",
  wasmURL: "/ffmpeg/ffmpeg-core.wasm",
} as const;

function sanitizeInputFileName(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.length > 0 ? cleaned : "input.mp4";
}

function parseStartTime(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseDurationFromLog(message: string): number | null {
  const match = /time=(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(message);
  if (!match) return null;
  const hours = Number.parseInt(match[1] ?? "0", 10);
  const mins = Number.parseInt(match[2] ?? "0", 10);
  const secs = Number.parseFloat(match[3] ?? "0");
  return hours * 3600 + mins * 60 + secs;
}

export async function extractAudioFromVideo(
  file: File,
  options: {
    expectedDurationSeconds: number;
    signal?: AbortSignal;
    onProgress?: (info: ExtractAudioProgress) => void;
  }
): Promise<ExtractAudioResult> {
  const { expectedDurationSeconds, signal, onProgress } = options;

  if (signal?.aborted) {
    throw new DOMException("Audio extraction cancelled.", "AbortError");
  }

  const ffmpeg = new FFmpeg();
  const mountDir = `/input_${Date.now()}`;
  const safeName = sanitizeInputFileName(file.name);
  const mountedFile = new File([file], safeName, { type: file.type });
  const inputPath = `${mountDir}/${safeName}`;
  const probeOutPath = "probe.json";
  const outputPath = "extracted.wav";

  let mounted = false;
  let aborted = false;

  const onAbort = () => {
    aborted = true;
    ffmpeg.terminate();
  };
  signal?.addEventListener("abort", onAbort, { once: true });

  const onLog = ({ message }: { type: string; message: string }) => {
    if (aborted || expectedDurationSeconds <= 0) return;
    const elapsed = parseDurationFromLog(message);
    if (elapsed !== null) {
      const ratio = Math.max(0.05, Math.min(0.95, elapsed / expectedDurationSeconds));
      onProgress?.({
        progress: ratio,
        message: `Extracting 16 kHz mono WAV (${Math.round(ratio * 100)}%)…`,
      });
    }
  };

  const onFfmpegProgress = ({
    progress,
    time,
  }: {
    progress: number;
    time: number;
  }) => {
    if (aborted) return;
    let ratio = Number.isFinite(progress) && progress > 0 ? progress : 0;
    if (ratio <= 0 && expectedDurationSeconds > 0 && time > 0) {
      ratio = time / 1_000_000 / expectedDurationSeconds;
    }
    const clamped = Math.max(0.05, Math.min(0.97, ratio));
    onProgress?.({
      progress: clamped,
      message: `Extracting 16 kHz mono WAV (${Math.round(clamped * 100)}%)…`,
    });
  };

  try {
    onProgress?.({ progress: 0.02, message: "Loading audio extractor (ffmpeg.wasm)…" });
    await ffmpeg.load(FFMPEG_ASSETS, { signal });

    if (signal?.aborted) {
      throw new DOMException("Audio extraction cancelled.", "AbortError");
    }

    ffmpeg.on("log", onLog);
    ffmpeg.on("progress", onFfmpegProgress);

    onProgress?.({ progress: 0.06, message: "Inspecting media streams…" });
    await ffmpeg.createDir(mountDir, { signal });
    await ffmpeg.mount(FFFSType.WORKERFS, { files: [mountedFile] }, mountDir);
    mounted = true;

    let audioOffsetSeconds = 0;
    const probeCode = await ffmpeg.ffprobe(
      [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_type,start_time,duration",
        "-of",
        "json",
        inputPath,
        "-o",
        probeOutPath,
      ],
      -1,
      { signal }
    );

    if (probeCode === 0) {
      const probeBytes = await ffmpeg.readFile(probeOutPath, "utf8", { signal });
      const parsed = JSON.parse(
        typeof probeBytes === "string"
          ? probeBytes
          : new TextDecoder().decode(probeBytes)
      ) as FFprobeResult;
      const streams = parsed.streams ?? [];
      const audioStream = streams.find((s) => s.codec_type === "audio");
      if (!audioStream) {
        throw new AudioExtractionError(
          "no_audio",
          "No audio stream found in this video file."
        );
      }
      const videoStream = streams.find((s) => s.codec_type === "video");
      const videoStart = parseStartTime(videoStream?.start_time);
      const audioStart = parseStartTime(audioStream.start_time);
      audioOffsetSeconds = audioStart - videoStart;
    }

    if (signal?.aborted) {
      throw new DOMException("Audio extraction cancelled.", "AbortError");
    }

    onProgress?.({ progress: 0.1, message: "Extracting 16 kHz mono PCM WAV…" });

    // If audio starts strictly earlier than video, trim the pre-video audio lead.
    // Otherwise aresample=async=1:first_pts=0 pads leading silence from t=0 up to audioStart - videoStart.
    const filterParts: string[] = [];
    if (audioOffsetSeconds < -0.005) {
      const trimSec = Math.abs(audioOffsetSeconds).toFixed(6);
      filterParts.push(`atrim=start=${trimSec}`, "asetpts=PTS-STARTPTS");
    }
    filterParts.push("aresample=async=1:first_pts=0");

    const exitCode = await ffmpeg.exec(
      [
        "-i",
        inputPath,
        "-vn",
        "-sn",
        "-dn",
        "-map",
        "0:a:0",
        "-af",
        filterParts.join(","),
        "-ac",
        String(AUDIO_CHANNELS),
        "-ar",
        String(AUDIO_SAMPLE_RATE),
        "-c:a",
        "pcm_s16le",
        "-map_metadata",
        "-1",
        "-f",
        "wav",
        outputPath,
      ],
      -1,
      { signal }
    );

    if (exitCode !== 0) {
      throw new AudioExtractionError(
        "extract_failed",
        `Audio extraction failed (ffmpeg exited with code ${exitCode}).`
      );
    }

    const fileData = await ffmpeg.readFile(outputPath, "binary", { signal });
    if (typeof fileData === "string" || fileData.byteLength < 44) {
      throw new AudioExtractionError(
        "extract_empty",
        "Extracted WAV output was empty or invalid."
      );
    }

    const wavBuffer = new ArrayBuffer(fileData.byteLength);
    new Uint8Array(wavBuffer).set(fileData);
    const wavBlob = new Blob([wavBuffer], { type: "audio/wav" });

    onProgress?.({ progress: 1, message: "Audio extraction complete." });

    return {
      wavBuffer,
      wavBlob,
      duration: expectedDurationSeconds,
      audioOffsetSeconds,
    };
  } catch (err) {
    if (aborted || signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
      throw new DOMException("Audio extraction cancelled.", "AbortError");
    }
    if (err instanceof AudioExtractionError) {
      throw err;
    }
    throw new AudioExtractionError(
      "extract_failed",
      err instanceof Error ? err.message : "Failed to extract audio from video."
    );
  } finally {
    signal?.removeEventListener("abort", onAbort);
    try {
      ffmpeg.off("log", onLog);
      ffmpeg.off("progress", onFfmpegProgress);
      if (!aborted && ffmpeg.loaded) {
        await ffmpeg.deleteFile(outputPath).catch(() => {});
        await ffmpeg.deleteFile(probeOutPath).catch(() => {});
        if (mounted) {
          await ffmpeg.unmount(mountDir).catch(() => {});
        }
        await ffmpeg.deleteDir(mountDir).catch(() => {});
      }
    } finally {
      ffmpeg.terminate();
    }
  }
}
