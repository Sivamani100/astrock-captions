"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, RefreshCw } from "lucide-react";
import { findActiveCaption } from "@/engine/groupCaptions";
import {
  DEFAULT_CAPTION_FONT_FAMILY,
  renderCaption,
} from "@/engine/renderCaption";
import { formatBytes, formatDuration } from "@/engine/validate";
import { useCaptionStore } from "@/store/captionStore";
import type { VideoMetadata } from "@/types/caption";

type VideoPreviewProps = {
  video: VideoMetadata;
  onReplaceFile: (file: File) => void;
  onTimeUpdate?: (time: number) => void;
};

type VideoWithRVFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (
    callback: (
      now: DOMHighResTimeStamp,
      metadata: { mediaTime?: number }
    ) => void
  ) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

function formatAspectLabel(width: number, height: number): string {
  const ratio = width / height;
  if (Math.abs(ratio - 16 / 9) < 0.05) return "16:9 Landscape";
  if (Math.abs(ratio - 9 / 16) < 0.05) return "9:16 Portrait";
  if (Math.abs(ratio - 1) < 0.05) return "1:1 Square";
  if (ratio > 1) return `Landscape (${width}×${height})`;
  return `Portrait (${width}×${height})`;
}

function getRenderedVideoRect(
  elemWidth: number,
  elemHeight: number,
  mediaWidth: number,
  mediaHeight: number
): { left: number; top: number; width: number; height: number } {
  if (
    elemWidth <= 0 ||
    elemHeight <= 0 ||
    mediaWidth <= 0 ||
    mediaHeight <= 0
  ) {
    return { left: 0, top: 0, width: elemWidth, height: elemHeight };
  }

  const containerRatio = elemWidth / elemHeight;
  const mediaRatio = mediaWidth / mediaHeight;

  if (mediaRatio > containerRatio) {
    const width = elemWidth;
    const height = elemWidth / mediaRatio;
    return {
      left: 0,
      top: (elemHeight - height) / 2,
      width,
      height,
    };
  }

  const height = elemHeight;
  const width = elemHeight * mediaRatio;
  return {
    left: (elemWidth - width) / 2,
    top: 0,
    width,
    height,
  };
}

const SPEED_OPTIONS = [0.5, 1, 1.25, 1.5, 2] as const;

export function VideoPreview({
  video,
  onReplaceFile,
  onTimeUpdate,
}: VideoPreviewProps) {
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<VideoWithRVFC>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const captions = useCaptionStore((s) => s.captions);
  const style = useCaptionStore((s) => s.style);
  const seekRequest = useCaptionStore((s) => s.seekRequest);

  const [fontsReady, setFontsReady] = useState(false);
  const [resolvedFontFamily, setResolvedFontFamily] = useState(
    DEFAULT_CAPTION_FONT_FAMILY
  );
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const captionsRef = useRef(captions);
  captionsRef.current = captions;
  const styleRef = useRef(style);
  styleRef.current = style;
  const fontRef = useRef(resolvedFontFamily);
  fontRef.current = resolvedFontFamily;
  const onTimeUpdateRef = useRef(onTimeUpdate);
  onTimeUpdateRef.current = onTimeUpdate;

  // Wait for self-hosted Noto Sans (Latin/Telugu/Devanagari/Tamil) fonts before canvas draws
  useEffect(() => {
    let cancelled = false;
    const loadFonts = async () => {
      if (typeof document !== "undefined" && document.fonts) {
        const rootStyles = getComputedStyle(document.documentElement);
        const notoVarNames = [
          "--font-noto-sans",
          "--font-noto-telugu",
          "--font-noto-devanagari",
          "--font-noto-tamil",
        ];
        const resolvedFamilies = notoVarNames
          .map((name) => rootStyles.getPropertyValue(name).trim())
          .filter(Boolean);
        if (resolvedFamilies.length > 0 && !cancelled) {
          setResolvedFontFamily(`${resolvedFamilies.join(", ")}, system-ui, sans-serif`);
        }
        try {
          await document.fonts.ready;
        } catch {
          // Proceed with fallback font list
        }
      }
      if (!cancelled) {
        setFontsReady(true);
      }
    };
    void loadFonts();
    return () => {
      cancelled = true;
    };
  }, []);

  const drawFrame = useCallback(
    (explicitMediaTime?: number) => {
      const videoEl = videoRef.current;
      const canvasEl = canvasRef.current;
      const stageEl = stageRef.current;
      if (!videoEl || !canvasEl || !stageEl) return;

      const stageRect = stageEl.getBoundingClientRect();
      const mediaW = videoEl.videoWidth || video.width;
      const mediaH = videoEl.videoHeight || video.height;
      const box = getRenderedVideoRect(
        stageRect.width,
        stageRect.height,
        mediaW,
        mediaH
      );

      if (box.width <= 0 || box.height <= 0) return;

      canvasEl.style.left = `${box.left}px`;
      canvasEl.style.top = `${box.top}px`;
      canvasEl.style.width = `${box.width}px`;
      canvasEl.style.height = `${box.height}px`;

      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const targetW = Math.max(1, Math.round(box.width * dpr));
      const targetH = Math.max(1, Math.round(box.height * dpr));

      if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
        canvasEl.width = targetW;
        canvasEl.height = targetH;
      }

      const ctx = canvasEl.getContext("2d");
      if (!ctx) return;

      const t =
        explicitMediaTime !== undefined && Number.isFinite(explicitMediaTime)
          ? explicitMediaTime
          : videoEl.currentTime;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!fontsReady) {
        ctx.clearRect(0, 0, box.width, box.height);
        return;
      }

      const activeCaption = findActiveCaption(captionsRef.current, t);
      renderCaption(
        ctx,
        activeCaption,
        t,
        {
          ...styleRef.current,
          fontFamily: fontRef.current,
        },
        box.width,
        box.height
      );

      onTimeUpdateRef.current?.(t);
    },
    [fontsReady, video.height, video.width]
  );

  // Sync drawing loop using requestVideoFrameCallback with rAF fallback
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    let rafId: number | null = null;
    let rvfcId: number | null = null;
    let disposed = false;

    const tick = (_now?: number, metadata?: { mediaTime?: number }) => {
      if (disposed) return;
      drawFrame(metadata?.mediaTime);

      if (!videoEl.paused && !videoEl.ended) {
        if (typeof videoEl.requestVideoFrameCallback === "function") {
          rvfcId = videoEl.requestVideoFrameCallback(tick);
        } else {
          rafId = window.requestAnimationFrame(() => tick());
        }
      }
    };

    const scheduleFrame = () => {
      if (disposed) return;
      if (rvfcId !== null && videoEl.cancelVideoFrameCallback) {
        videoEl.cancelVideoFrameCallback(rvfcId);
        rvfcId = null;
      }
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      drawFrame();

      if (!videoEl.paused && !videoEl.ended) {
        if (typeof videoEl.requestVideoFrameCallback === "function") {
          rvfcId = videoEl.requestVideoFrameCallback(tick);
        } else {
          rafId = window.requestAnimationFrame(() => tick());
        }
      }
    };

    const onVideoEvent = () => scheduleFrame();

    videoEl.addEventListener("play", onVideoEvent);
    videoEl.addEventListener("playing", onVideoEvent);
    videoEl.addEventListener("pause", onVideoEvent);
    videoEl.addEventListener("seeked", onVideoEvent);
    videoEl.addEventListener("ratechange", onVideoEvent);
    videoEl.addEventListener("loadeddata", onVideoEvent);
    videoEl.addEventListener("loadedmetadata", onVideoEvent);

    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === stageRef.current);
      requestAnimationFrame(() => drawFrame());
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);

    const resizeObserver = new ResizeObserver(() => drawFrame());
    if (stageRef.current) {
      resizeObserver.observe(stageRef.current);
    }

    drawFrame();

    return () => {
      disposed = true;
      if (rvfcId !== null && videoEl.cancelVideoFrameCallback) {
        videoEl.cancelVideoFrameCallback(rvfcId);
      }
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      videoEl.removeEventListener("play", onVideoEvent);
      videoEl.removeEventListener("playing", onVideoEvent);
      videoEl.removeEventListener("pause", onVideoEvent);
      videoEl.removeEventListener("seeked", onVideoEvent);
      videoEl.removeEventListener("ratechange", onVideoEvent);
      videoEl.removeEventListener("loadeddata", onVideoEvent);
      videoEl.removeEventListener("loadedmetadata", onVideoEvent);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      resizeObserver.disconnect();
    };
  }, [drawFrame, video.objectUrl]);

  // Redraw immediately when captions, style, or font readiness changes
  useEffect(() => {
    drawFrame();
  }, [captions, style, fontsReady, drawFrame]);

  // Handle seek requests from caption list clicks
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!seekRequest || !videoEl) return;
    videoEl.currentTime = seekRequest.time;
    drawFrame(seekRequest.time);
  }, [seekRequest, drawFrame]);

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const toggleFullscreen = async () => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    try {
      if (document.fullscreenElement === stageEl) {
        await document.exitFullscreen();
      } else {
        await stageEl.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted environments
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-zinc-800 bg-black p-2">
        <div
          ref={stageRef}
          data-testid="video-stage"
          className="relative flex w-full items-center justify-center bg-black"
          style={
            isFullscreen
              ? { width: "100%", height: "100%" }
              : {
                  aspectRatio: `${video.width} / ${video.height}`,
                  maxHeight: "68vh",
                  maxWidth:
                    video.orientation === "portrait"
                      ? `calc(68vh * ${video.width / video.height})`
                      : "100%",
                }
          }
        >
          <video
            ref={videoRef}
            key={video.objectUrl}
            src={video.objectUrl}
            controls
            controlsList="nofullscreen"
            playsInline
            preload="auto"
            data-testid="video-player"
            className="h-full w-full rounded-xl bg-black object-contain"
          />
          <canvas
            ref={canvasRef}
            data-testid="caption-canvas"
            className="pointer-events-none absolute z-10"
          />
          {isFullscreen && (
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              data-testid="exit-fullscreen-button"
              className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900/85 px-3 py-1.5 text-xs font-medium text-zinc-100 backdrop-blur hover:bg-zinc-800"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Exit Fullscreen
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-xs text-zinc-300">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span
            className="max-w-[200px] truncate font-medium text-zinc-100"
            title={video.fileName}
          >
            {video.fileName}
          </span>
          <span data-testid="video-dimensions">
            {video.width}×{video.height}
          </span>
          <span
            data-testid="video-orientation"
            className="rounded-md bg-zinc-800 px-2 py-0.5 text-zinc-200"
          >
            {formatAspectLabel(video.width, video.height)}
          </span>
          <span data-testid="video-duration">{formatDuration(video.duration)}</span>
          <span>{formatBytes(video.fileSize)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-0.5">
            {SPEED_OPTIONS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => handleSpeedChange(rate)}
                data-testid={`speed-${rate}`}
                className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                  playbackRate === rate
                    ? "bg-amber-400 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {rate}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            data-testid="fullscreen-button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
            title="Fullscreen with synced captions"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            Fullscreen
          </button>

          <input
            ref={replaceInputRef}
            id="replace-video-input"
            name="replaceVideoFile"
            type="file"
            accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
            className="hidden"
            data-testid="replace-file-input"
            onChange={(e) => {
              const next = e.target.files?.[0];
              if (next) onReplaceFile(next);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => replaceInputRef.current?.click()}
            data-testid="replace-video-button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Replace
          </button>
        </div>
      </div>
    </div>
  );
}
