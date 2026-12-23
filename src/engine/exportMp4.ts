import { FFmpeg, FFFSType } from "@ffmpeg/ffmpeg";
import {
  CAPTION_TEMPLATES_MAP,
  type CaptionFontKey,
} from "@/config/captionTemplates";
import { findActiveCaption } from "@/engine/groupCaptions";
import {
  renderCaption,
  type CaptionRenderStyle,
} from "@/engine/renderCaption";
import { preloadCaptionFonts } from "@/lib/studio/fonts";
import type { Caption, VideoMetadata } from "@/types/caption";

export type Mp4ExportQuality = "1080p" | "720p";

export type ExportFrameAspect = "original" | "9:16" | "16:9" | "1:1";

export type ExportVideoTransform = {
  scale: number;
  x: number;
  y: number;
  rotate: number;
  opacity: number;
  previewWidth?: number;
};

export type ExportMp4Progress = {
  progress: number; // 0 to 1
  phase: "preparing" | "rendering" | "muxing" | "done";
  message: string;
  currentFrame?: number;
  totalFrames?: number;
};

export type ExportMp4Result = {
  mp4Blob: Blob;
  filename: string;
  width: number;
  height: number;
  duration: number;
  encoderMode: "webcodecs" | "ffmpeg-x264";
};

export type ExportMp4Options = {
  file: File;
  objectUrl: string;
  videoMeta: VideoMetadata;
  captions: readonly Caption[];
  style: CaptionRenderStyle;
  captionsEnabled?: boolean;
  frameAspect?: ExportFrameAspect;
  transform?: ExportVideoTransform;
  quality?: Mp4ExportQuality;
  fps?: number;
  signal?: AbortSignal;
  onProgress?: (info: ExportMp4Progress) => void;
};

const FFMPEG_ASSETS = {
  classWorkerURL: "/ffmpeg/worker.js",
  coreURL: "/ffmpeg/ffmpeg-core.js",
  wasmURL: "/ffmpeg/ffmpeg-core.wasm",
} as const;

type FFprobeStream = {
  codec_type?: string;
  start_time?: string;
};

type FFprobeResult = {
  streams?: FFprobeStream[];
};

function makeEven(n: number): number {
  return Math.max(16, Math.round(n / 2) * 2);
}

/**
 * Computes exact even H.264 output dimensions at full 1080p (or 720p) quality
 * targeting the chosen studio aspect ratio (9:16, 16:9, 1:1, or original).
 */
export function computeExportDimensions(
  sourceWidth: number,
  sourceHeight: number,
  frameAspect: ExportFrameAspect = "original",
  quality: Mp4ExportQuality = "1080p"
): { width: number; height: number } {
  const shortSide = quality === "1080p" ? 1080 : 720;
  const maxLongEdge = quality === "1080p" ? 2560 : 1920;

  let targetAspect: number;
  if (frameAspect === "9:16") {
    targetAspect = 9 / 16;
  } else if (frameAspect === "16:9") {
    targetAspect = 16 / 9;
  } else if (frameAspect === "1:1") {
    targetAspect = 1;
  } else {
    targetAspect =
      sourceWidth > 0 && sourceHeight > 0 ? sourceWidth / sourceHeight : 16 / 9;
  }

  let width: number;
  let height: number;

  if (targetAspect >= 1) {
    height = shortSide;
    width = makeEven(Math.min(maxLongEdge, Math.round(shortSide * targetAspect)));
  } else {
    width = shortSide;
    height = makeEven(Math.min(maxLongEdge, Math.round(shortSide / targetAspect)));
  }

  return { width: makeEven(width), height: makeEven(height) };
}

/**
 * Computes object-contain destination rectangle matching NleStagePreview.
 */
export function computeRenderedVideoBox(
  stageWidth: number,
  stageHeight: number,
  mediaWidth: number,
  mediaHeight: number
): { left: number; top: number; width: number; height: number } {
  if (
    stageWidth <= 0 ||
    stageHeight <= 0 ||
    mediaWidth <= 0 ||
    mediaHeight <= 0
  ) {
    return { left: 0, top: 0, width: stageWidth, height: stageHeight };
  }
  const containerRatio = stageWidth / stageHeight;
  const mediaRatio = mediaWidth / mediaHeight;
  if (mediaRatio > containerRatio) {
    const width = stageWidth;
    const height = stageWidth / mediaRatio;
    return { left: 0, top: (stageHeight - height) / 2, width, height };
  }
  const height = stageHeight;
  const width = stageHeight * mediaRatio;
  return { left: (stageWidth - width) / 2, top: 0, width, height };
}

export function selectBestVideoBitrate(
  width: number,
  height: number,
  fps: number
): number {
  const pixels = width * height;
  if (pixels >= 1_800_000) {
    return fps >= 48 ? 12_000_000 : 8_000_000; // Full 1080p HD crisp text
  }
  return 4_500_000;
}

export function concatUint8Arrays(chunks: readonly Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return merged;
}

export function formatExportFilename(
  sourceTitle: string,
  quality: Mp4ExportQuality = "1080p"
): string {
  const base = sourceTitle
    .replace(/\.[^.]+$/, "")
    .replace(/[\\/:*?"<>|]+/g, "_")
    .trim();
  const safe = base.length > 0 ? base : "kapncut-video";
  return `${safe}-captioned-${quality}.mp4`;
}

function sanitizeInputFileName(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.length > 0 ? cleaned : "input.mp4";
}

function parseStartTime(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function selectSupportedH264Config(
  width: number,
  height: number,
  fps: number,
  bitrate: number
): Promise<VideoEncoderConfig | null> {
  if (
    typeof VideoEncoder !== "function" ||
    typeof VideoFrame !== "function"
  ) {
    return null;
  }

  // H.264 High/Main/Baseline Level 4.2 & 4.0 profiles covering 1080x1920 & 1920x1080
  const codecs = [
    "avc1.64002a",
    "avc1.4d002a",
    "avc1.640028",
    "avc1.4d0028",
    "avc1.42E028",
    "avc1.420028",
    "avc1.4d001f",
    "avc1.42001f",
  ];

  const hwModes: HardwareAcceleration[] = ["prefer-hardware", "no-preference"];

  for (const hardwareAcceleration of hwModes) {
    for (const codec of codecs) {
      const cfg: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        latencyMode: "quality",
        hardwareAcceleration,
        avc: { format: "annexb" },
      };
      try {
        const support = await VideoEncoder.isConfigSupported(cfg);
        if (support.supported && support.config) {
          return support.config;
        }
      } catch {
        // try next codec profile
      }
    }
  }

  return null;
}

async function loadVideoElement(
  objectUrl: string,
  signal?: AbortSignal
): Promise<HTMLVideoElement> {
  if (signal?.aborted) {
    throw new DOMException("Export cancelled.", "AbortError");
  }

  const videoEl = document.createElement("video");
  videoEl.muted = true;
  videoEl.playsInline = true;
  videoEl.preload = "auto";
  videoEl.crossOrigin = "anonymous";
  videoEl.src = objectUrl;

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      videoEl.removeEventListener("loadeddata", onReady);
      videoEl.removeEventListener("canplay", onReady);
      videoEl.removeEventListener("error", onErr);
      signal?.removeEventListener("abort", onAbort);
      clearTimeout(timer);
    };
    const onReady = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onErr = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error("Could not load video frames for export."));
    };
    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new DOMException("Export cancelled.", "AbortError"));
    };
    const timer = window.setTimeout(() => {
      if (videoEl.readyState >= 2) {
        onReady();
      } else {
        onErr();
      }
    }, 10_000);

    if (videoEl.readyState >= 2) {
      onReady();
      return;
    }
    videoEl.addEventListener("loadeddata", onReady, { once: true });
    videoEl.addEventListener("canplay", onReady, { once: true });
    videoEl.addEventListener("error", onErr, { once: true });
    signal?.addEventListener("abort", onAbort, { once: true });
    videoEl.load();
  });

  return videoEl;
}

async function seekVideoExact(
  videoEl: HTMLVideoElement,
  targetSec: number,
  signal?: AbortSignal
): Promise<void> {
  if (signal?.aborted) {
    throw new DOMException("Export cancelled.", "AbortError");
  }
  if (Math.abs(videoEl.currentTime - targetSec) <= 0.0005 && videoEl.readyState >= 2) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      videoEl.removeEventListener("seeked", onSeeked);
      videoEl.removeEventListener("error", onErr);
      signal?.removeEventListener("abort", onAbort);
      clearTimeout(timer);
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onSeeked = () => finish();
    const onErr = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error("Video decoder error while seeking frame."));
    };
    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new DOMException("Export cancelled.", "AbortError"));
    };
    const timer = window.setTimeout(finish, 2000);
    videoEl.addEventListener("seeked", onSeeked, { once: true });
    videoEl.addEventListener("error", onErr, { once: true });
    signal?.addEventListener("abort", onAbort, { once: true });
    videoEl.currentTime = targetSec;
  });
}

function drawCompositedFrame(params: {
  ctx: CanvasRenderingContext2D;
  captionCanvas: HTMLCanvasElement;
  captionCtx: CanvasRenderingContext2D;
  videoEl: HTMLVideoElement;
  outWidth: number;
  outHeight: number;
  mediaWidth: number;
  mediaHeight: number;
  transform?: ExportVideoTransform;
  timeSec: number;
  captions: readonly Caption[];
  style: CaptionRenderStyle;
  captionsEnabled: boolean;
}) {
  const {
    ctx,
    captionCanvas,
    captionCtx,
    videoEl,
    outWidth,
    outHeight,
    mediaWidth,
    mediaHeight,
    transform,
    timeSec,
    captions,
    style,
    captionsEnabled,
  } = params;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, outWidth, outHeight);

  const box = computeRenderedVideoBox(
    outWidth,
    outHeight,
    mediaWidth,
    mediaHeight
  );

  const scale = transform ? transform.scale / 100 : 1;
  const rotRad = transform ? (transform.rotate * Math.PI) / 180 : 0;
  const opacity = transform ? Math.max(0, Math.min(1, transform.opacity / 100)) : 1;
  const panFactor =
    transform?.previewWidth && transform.previewWidth > 0
      ? outWidth / transform.previewWidth
      : outWidth / 400;
  const offsetX = transform ? transform.x * panFactor : 0;
  const offsetY = transform ? transform.y * panFactor : 0;

  // Draw underlying video frame with user Transform applied
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(outWidth / 2 + offsetX, outHeight / 2 + offsetY);
  if (rotRad !== 0) ctx.rotate(rotRad);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.translate(-outWidth / 2, -outHeight / 2);
  ctx.drawImage(videoEl, box.left, box.top, box.width, box.height);
  ctx.restore();

  // Render exact animated word-timed captions onto an isolated transparent overlay
  // canvas so renderCaption's internal clearRect never erases underlying video pixels.
  if (captionsEnabled && captions.length > 0) {
    const activeCaption = findActiveCaption(captions, timeSec);
    if (activeCaption) {
      const overlayW = Math.max(1, Math.round(box.width));
      const overlayH = Math.max(1, Math.round(box.height));
      if (captionCanvas.width !== overlayW || captionCanvas.height !== overlayH) {
        captionCanvas.width = overlayW;
        captionCanvas.height = overlayH;
      }
      captionCtx.setTransform(1, 0, 0, 1, 0, 0);
      renderCaption(
        captionCtx,
        activeCaption,
        timeSec,
        style,
        overlayW,
        overlayH
      );

      ctx.save();
      ctx.translate(outWidth / 2 + offsetX, outHeight / 2 + offsetY);
      if (rotRad !== 0) ctx.rotate(rotRad);
      if (scale !== 1) ctx.scale(scale, scale);
      ctx.drawImage(
        captionCanvas,
        -box.width / 2,
        -box.height / 2,
        box.width,
        box.height
      );
      ctx.restore();
    }
  }
}

async function yieldToMainThread(): Promise<void> {
  await new Promise<void>((r) => setTimeout(r, 0));
}

/**
 * Renders 1080p (or 720p) captioned frames deterministically on HTML5 Canvas,
 * encodes H.264 via hardware-accelerated WebCodecs VideoEncoder (falling back cleanly
 * to ffmpeg.wasm libx264 when needed), and muxes synced AAC audio with faststart MP4.
 */
export async function exportCaptionedMp4(
  options: ExportMp4Options
): Promise<ExportMp4Result> {
  const {
    file,
    objectUrl,
    videoMeta,
    captions,
    style,
    captionsEnabled = true,
    frameAspect = "original",
    transform,
    quality = "1080p",
    fps = 30,
    signal,
    onProgress,
  } = options;

  if (signal?.aborted) {
    throw new DOMException("Export cancelled.", "AbortError");
  }

  onProgress?.({
    progress: 0.02,
    phase: "preparing",
    message: `Preparing ${quality} canvas & webfonts…`,
  });

  if (typeof document !== "undefined" && document.fonts) {
    try {
      const tpl = style.templateId
        ? CAPTION_TEMPLATES_MAP.get(style.templateId)
        : undefined;
      await preloadCaptionFonts(
        [
          style.fontKey as CaptionFontKey | undefined,
          tpl?.fontKey,
          tpl?.activeFontKey,
          tpl?.thirdFontKey,
          "noto",
        ],
        style.fontFamilies
      );
      await document.fonts.ready;
    } catch {
      // ignore font wait errors
    }
  }

  const videoEl = await loadVideoElement(objectUrl, signal);
  const mediaWidth = videoEl.videoWidth || videoMeta.width || 1280;
  const mediaHeight = videoEl.videoHeight || videoMeta.height || 720;
  const duration = Math.max(
    0.1,
    Number.isFinite(videoEl.duration) && videoEl.duration > 0
      ? videoEl.duration
      : videoMeta.duration
  );

  const { width: outWidth, height: outHeight } = computeExportDimensions(
    mediaWidth,
    mediaHeight,
    frameAspect,
    quality
  );
  const totalFrames = Math.max(1, Math.ceil(duration * fps));
  const frameDurationUs = Math.round(1_000_000 / fps);
  const bitrate = selectBestVideoBitrate(outWidth, outHeight, fps);

  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext("2d", { alpha: false });
  const captionCanvas = document.createElement("canvas");
  captionCanvas.width = outWidth;
  captionCanvas.height = outHeight;
  const captionCtx = captionCanvas.getContext("2d", { alpha: true });
  if (!ctx || !captionCtx) {
    throw new Error("Could not acquire 2D canvas context for video export.");
  }

  const h264Config = await selectSupportedH264Config(
    outWidth,
    outHeight,
    fps,
    bitrate
  );

  const ffmpeg = new FFmpeg();
  const mountDir = `/export_in_${Date.now()}`;
  const safeName = sanitizeInputFileName(file.name);
  const mountedFile = new File([file], safeName, { type: file.type });
  const inputPath = `${mountDir}/${safeName}`;
  const probeOutPath = "export_probe.json";
  const annexBPath = "captions_video.h264";
  const outputPath = "captioned_output.mp4";
  const tempJpegNames: string[] = [];

  let mounted = false;
  let aborted = false;
  let encoder: VideoEncoder | null = null;
  const onAbort = () => {
    aborted = true;
    try {
      if (encoder && encoder.state !== "closed") {
        encoder.close();
      }
    } catch {
      // ignore
    }
    ffmpeg.terminate();
  };
  signal?.addEventListener("abort", onAbort, { once: true });

  try {
    let encoderMode: "webcodecs" | "ffmpeg-x264";
    const h264Chunks: Uint8Array[] = [];
    let encoderFatalError: Error | null = null;

    if (h264Config && typeof VideoEncoder === "function") {
      encoderMode = "webcodecs";
      encoder = new VideoEncoder({
        output: (chunk) => {
          const buf = new Uint8Array(chunk.byteLength);
          chunk.copyTo(buf);
          h264Chunks.push(buf);
        },
        error: (err) => {
          encoderFatalError =
            err instanceof Error ? err : new Error(String(err));
        },
      });
      encoder.configure(h264Config);

      for (let i = 0; i < totalFrames; i++) {
        if (aborted || signal?.aborted) {
          throw new DOMException("Export cancelled.", "AbortError");
        }
        if (encoderFatalError) {
          throw encoderFatalError;
        }

        while (encoder.encodeQueueSize >= 6) {
          await yieldToMainThread();
          if (aborted || signal?.aborted) {
            throw new DOMException("Export cancelled.", "AbortError");
          }
          if (encoderFatalError) {
            throw encoderFatalError;
          }
        }

        const timeSec = Math.min(i / fps, Math.max(0, duration - 0.005));
        await seekVideoExact(videoEl, timeSec, signal);

        drawCompositedFrame({
          ctx,
          captionCanvas,
          captionCtx,
          videoEl,
          outWidth,
          outHeight,
          mediaWidth,
          mediaHeight,
          transform,
          timeSec,
          captions,
          style,
          captionsEnabled,
        });

        const vFrame = new VideoFrame(canvas, {
          timestamp: i * frameDurationUs,
          duration: frameDurationUs,
        });
        encoder.encode(vFrame, { keyFrame: i % (fps * 2) === 0 });
        vFrame.close();

        if (i % 4 === 0 || i === totalFrames - 1) {
          const ratio = 0.04 + 0.76 * ((i + 1) / totalFrames);
          onProgress?.({
            progress: ratio,
            phase: "rendering",
            currentFrame: i + 1,
            totalFrames,
            message: `Rendering ${outWidth}×${outHeight} captions (${i + 1}/${totalFrames} frames)…`,
          });
          await yieldToMainThread();
        }
      }

      await encoder.flush();
      if (encoderFatalError) throw encoderFatalError;
      encoder.close();
      encoder = null;

      onProgress?.({
        progress: 0.84,
        phase: "muxing",
        message: "Loading MP4 muxer (ffmpeg.wasm)…",
      });
      await ffmpeg.load(FFMPEG_ASSETS, { signal });
      await ffmpeg.writeFile(annexBPath, concatUint8Arrays(h264Chunks), {
        signal,
      });
    } else {
      // Universal ffmpeg.wasm libx264 fallback when H.264 WebCodecs isn't available
      encoderMode = "ffmpeg-x264";
      onProgress?.({
        progress: 0.05,
        phase: "preparing",
        message: "Loading x264 encoder (ffmpeg.wasm)…",
      });
      await ffmpeg.load(FFMPEG_ASSETS, { signal });

      for (let i = 0; i < totalFrames; i++) {
        if (aborted || signal?.aborted) {
          throw new DOMException("Export cancelled.", "AbortError");
        }
        const timeSec = Math.min(i / fps, Math.max(0, duration - 0.005));
        await seekVideoExact(videoEl, timeSec, signal);

        drawCompositedFrame({
          ctx,
          captionCanvas,
          captionCtx,
          videoEl,
          outWidth,
          outHeight,
          mediaWidth,
          mediaHeight,
          transform,
          timeSec,
          captions,
          style,
          captionsEnabled,
        });

        const jpgBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.92)
        );
        if (!jpgBlob) {
          throw new Error("Failed to encode video frame image.");
        }
        const frameName = `f${String(i).padStart(6, "0")}.jpg`;
        tempJpegNames.push(frameName);
        const bytes = new Uint8Array(await jpgBlob.arrayBuffer());
        await ffmpeg.writeFile(frameName, bytes, { signal });

        if (i % 3 === 0 || i === totalFrames - 1) {
          const ratio = 0.06 + 0.64 * ((i + 1) / totalFrames);
          onProgress?.({
            progress: ratio,
            phase: "rendering",
            currentFrame: i + 1,
            totalFrames,
            message: `Capturing ${outWidth}×${outHeight} frames (${i + 1}/${totalFrames})…`,
          });
          await yieldToMainThread();
        }
      }
    }

    if (aborted || signal?.aborted) {
      throw new DOMException("Export cancelled.", "AbortError");
    }

    onProgress?.({
      progress: 0.88,
      phase: "muxing",
      message: "Synchronizing audio & building 1080p MP4…",
    });

    await ffmpeg.createDir(mountDir, { signal });
    await ffmpeg.mount(FFFSType.WORKERFS, { files: [mountedFile] }, mountDir);
    mounted = true;

    let hasAudio = true;
    let audioOffsetSeconds = 0;

    const probeCode = await ffmpeg.ffprobe(
      [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_type,start_time",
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
      const probeBytes = await ffmpeg.readFile(probeOutPath, "utf8", {
        signal,
      });
      const parsed = JSON.parse(
        typeof probeBytes === "string"
          ? probeBytes
          : new TextDecoder().decode(probeBytes)
      ) as FFprobeResult;
      const streams = parsed.streams ?? [];
      const audioStream = streams.find((s) => s.codec_type === "audio");
      const videoStream = streams.find((s) => s.codec_type === "video");
      hasAudio = Boolean(audioStream);
      if (audioStream) {
        audioOffsetSeconds =
          parseStartTime(audioStream.start_time) -
          parseStartTime(videoStream?.start_time);
      }
    }

    const renderedDurationSec = totalFrames / fps;
    const args: string[] = [];
    if (encoderMode === "webcodecs") {
      // Generate monotonic PTS for raw Annex-B stream; avoid -shortest dropping audio on raw inputs
      args.push("-fflags", "+genpts", "-r", String(fps), "-f", "h264", "-i", annexBPath);
    } else {
      args.push("-framerate", String(fps), "-i", "f%06d.jpg");
    }
    args.push("-i", inputPath, "-map", "0:v:0");

    if (hasAudio) {
      const afParts: string[] = [];
      if (audioOffsetSeconds < -0.005) {
        afParts.push(
          `atrim=start=${Math.abs(audioOffsetSeconds).toFixed(6)}`,
          "asetpts=PTS-STARTPTS"
        );
      }
      afParts.push("aresample=async=1:first_pts=0");
      args.push(
        "-map",
        "1:a:0?",
        "-af",
        afParts.join(","),
        "-c:a",
        "aac",
        "-b:a",
        "192k"
      );
    } else {
      args.push("-an");
    }

    if (encoderMode === "webcodecs") {
      args.push("-c:v", "copy");
    } else {
      args.push(
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        "19",
        "-pix_fmt",
        "yuv420p"
      );
    }

    args.push(
      "-t",
      renderedDurationSec.toFixed(3),
      "-movflags",
      "+faststart",
      "-map_metadata",
      "-1",
      outputPath
    );

    const exitCode = await ffmpeg.exec(args, -1, { signal });
    if (exitCode !== 0) {
      throw new Error(`MP4 export muxing failed (ffmpeg exit code ${exitCode}).`);
    }

    const outData = await ffmpeg.readFile(outputPath, "binary", { signal });
    if (typeof outData === "string" || outData.byteLength < 1024) {
      throw new Error("Exported MP4 output was empty or invalid.");
    }

    const mp4Copy = new Uint8Array(outData.byteLength);
    mp4Copy.set(outData);
    const mp4Blob = new Blob([mp4Copy.buffer], { type: "video/mp4" });
    const filename = formatExportFilename(file.name, quality);

    onProgress?.({
      progress: 1,
      phase: "done",
      message: `${outWidth}×${outHeight} MP4 ready!`,
      currentFrame: totalFrames,
      totalFrames,
    });

    return {
      mp4Blob,
      filename,
      width: outWidth,
      height: outHeight,
      duration,
      encoderMode,
    };
  } finally {
    signal?.removeEventListener("abort", onAbort);
    videoEl.removeAttribute("src");
    videoEl.load();
    try {
      if (encoder && encoder.state !== "closed") {
        encoder.close();
      }
    } catch {
      // ignore
    }
    try {
      if (!aborted && ffmpeg.loaded) {
        await ffmpeg.deleteFile(outputPath).catch(() => {});
        await ffmpeg.deleteFile(probeOutPath).catch(() => {});
        await ffmpeg.deleteFile(annexBPath).catch(() => {});
        for (const frameName of tempJpegNames) {
          await ffmpeg.deleteFile(frameName).catch(() => {});
        }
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
