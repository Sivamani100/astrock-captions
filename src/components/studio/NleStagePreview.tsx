"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CAPTION_TEMPLATES_MAP,
  type CaptionFontKey,
} from "@/config/captionTemplates";
import { findActiveCaption } from "@/engine/groupCaptions";
import {
  DEFAULT_CAPTION_FONT_FAMILY,
  renderCaption,
} from "@/engine/renderCaption";
import {
  preloadCaptionFonts,
  resolveStudioFontFamilies,
} from "@/lib/studio/fonts";
import { useCaptionStore } from "@/store/captionStore";
import type { VideoMetadata } from "@/types/caption";

export type VideoFrameTransform = {
  scale: number;
  x: number;
  y: number;
  rotate: number;
  opacity: number;
};

export const DEFAULT_VIDEO_TRANSFORM: VideoFrameTransform = {
  scale: 100,
  x: 0,
  y: 0,
  rotate: 0,
  opacity: 100,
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

function getRenderedVideoRect(
  elemWidth: number,
  elemHeight: number,
  mediaWidth: number,
  mediaHeight: number
): { left: number; top: number; width: number; height: number } {
  if (elemWidth <= 0 || elemHeight <= 0 || mediaWidth <= 0 || mediaHeight <= 0) {
    return { left: 0, top: 0, width: elemWidth, height: elemHeight };
  }
  const containerRatio = elemWidth / elemHeight;
  const mediaRatio = mediaWidth / mediaHeight;
  if (mediaRatio > containerRatio) {
    const width = elemWidth;
    const height = elemWidth / mediaRatio;
    return { left: 0, top: (elemHeight - height) / 2, width, height };
  }
  const height = elemHeight;
  const width = elemHeight * mediaRatio;
  return { left: (elemWidth - width) / 2, top: 0, width, height };
}

function formatClock(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const secs = (safe % 60).toFixed(1).padStart(4, "0");
  return `${String(mins).padStart(2, "0")}:${secs}`;
}

export function NleStagePreview({
  video,
  transform,
  frameAspect,
  onTimeUpdate,
  isDark = true,
}: {
  video: VideoMetadata;
  transform: VideoFrameTransform;
  frameAspect: "original" | "9:16" | "16:9" | "1:1";
  onTimeUpdate?: (time: number) => void;
  isDark?: boolean;
}) {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<VideoWithRVFC>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const captions = useCaptionStore((s) => s.captions);
  const style = useCaptionStore((s) => s.style);
  const seekRequest = useCaptionStore((s) => s.seekRequest);
  const requestSeek = useCaptionStore((s) => s.requestSeek);

  const [fontsReady, setFontsReady] = useState(false);
  const [resolvedFontFamily, setResolvedFontFamily] = useState(
    DEFAULT_CAPTION_FONT_FAMILY
  );
  const [resolvedFontMap, setResolvedFontMap] = useState<
    Partial<Record<CaptionFontKey, string>>
  >({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [containerBounds, setContainerBounds] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });

  const captionsRef = useRef(captions);
  captionsRef.current = captions;
  const styleRef = useRef(style);
  styleRef.current = style;
  const fontRef = useRef(resolvedFontFamily);
  fontRef.current = resolvedFontFamily;
  const fontMapRef = useRef(resolvedFontMap);
  fontMapRef.current = resolvedFontMap;
  const onTimeUpdateRef = useRef(onTimeUpdate);
  onTimeUpdateRef.current = onTimeUpdate;

  // Preload all template Latin/Indic webfonts before drawing canvas captions
  useEffect(() => {
    let cancelled = false;
    const loadFonts = async () => {
      if (typeof document !== "undefined" && document.fonts) {
        const resolved = resolveStudioFontFamilies();
        if (!cancelled) {
          setResolvedFontFamily(resolved.fallbackFamily);
          setResolvedFontMap(resolved.fontMap);
        }
        try {
          await document.fonts.ready;
        } catch {
          // Proceed gracefully
        }
      }
      if (!cancelled) setFontsReady(true);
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
      const box = getRenderedVideoRect(stageRect.width, stageRect.height, mediaW, mediaH);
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

      setCurrentTime(t);
      onTimeUpdateRef.current?.(t);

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
          fontFamilies: fontMapRef.current,
        },
        box.width,
        box.height
      );
    },
    [fontsReady, video.height, video.width]
  );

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
      setIsPlaying(!videoEl.paused && !videoEl.ended);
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
    videoEl.addEventListener("ended", onVideoEvent);
    videoEl.addEventListener("seeked", onVideoEvent);
    videoEl.addEventListener("ratechange", onVideoEvent);
    videoEl.addEventListener("loadeddata", onVideoEvent);
    videoEl.addEventListener("loadedmetadata", onVideoEvent);

    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === stageRef.current);
      requestAnimationFrame(() => drawFrame());
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);

    const syncBoundsAndDraw = () => {
      if (stageContainerRef.current) {
        const cw = Math.max(0, stageContainerRef.current.clientWidth - 20);
        const ch = Math.max(0, stageContainerRef.current.clientHeight - 20);
        setContainerBounds((prev) =>
          prev.w === cw && prev.h === ch ? prev : { w: cw, h: ch }
        );
      }
      drawFrame();
    };

    const resizeObserver = new ResizeObserver(syncBoundsAndDraw);
    if (stageContainerRef.current) resizeObserver.observe(stageContainerRef.current);
    if (stageRef.current) resizeObserver.observe(stageRef.current);

    syncBoundsAndDraw();

    return () => {
      disposed = true;
      if (rvfcId !== null && videoEl.cancelVideoFrameCallback) {
        videoEl.cancelVideoFrameCallback(rvfcId);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
      videoEl.removeEventListener("play", onVideoEvent);
      videoEl.removeEventListener("playing", onVideoEvent);
      videoEl.removeEventListener("pause", onVideoEvent);
      videoEl.removeEventListener("ended", onVideoEvent);
      videoEl.removeEventListener("seeked", onVideoEvent);
      videoEl.removeEventListener("ratechange", onVideoEvent);
      videoEl.removeEventListener("loadeddata", onVideoEvent);
      videoEl.removeEventListener("loadedmetadata", onVideoEvent);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      resizeObserver.disconnect();
    };
  }, [drawFrame, video.objectUrl]);

  useEffect(() => {
    drawFrame();
  }, [captions, style, fontsReady, drawFrame]);

  // Explicitly load the active template's font families so Canvas draws with real glyphs immediately
  useEffect(() => {
    let cancelled = false;
    const tpl = style.templateId
      ? CAPTION_TEMPLATES_MAP.get(style.templateId)
      : undefined;
    const keys: Array<CaptionFontKey | undefined> = [
      style.fontKey as CaptionFontKey | undefined,
      tpl?.fontKey,
      tpl?.activeFontKey,
      tpl?.thirdFontKey,
      "noto",
    ];
    void preloadCaptionFonts(keys, fontMapRef.current).then(() => {
      if (!cancelled) drawFrame();
    });
    const onLoadingDone = () => {
      if (!cancelled) drawFrame();
    };
    if (typeof document !== "undefined" && document.fonts?.addEventListener) {
      document.fonts.addEventListener("loadingdone", onLoadingDone);
      return () => {
        cancelled = true;
        document.fonts.removeEventListener("loadingdone", onLoadingDone);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [style.templateId, style.fontKey, drawFrame]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!seekRequest || !videoEl) return;
    videoEl.currentTime = seekRequest.time;
    drawFrame(seekRequest.time);
  }, [seekRequest, drawFrame]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      v.playbackRate = playbackSpeed;
      void v.play();
    } else {
      v.pause();
    }
  };

  const cyclePlaybackSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2] as const;
    const idx = speeds.indexOf(playbackSpeed as (typeof speeds)[number]);
    const next = speeds[(idx + 1) % speeds.length] ?? 1;
    setPlaybackSpeed(next);
    if (videoRef.current) {
      videoRef.current.playbackRate = next;
    }
  };

  const jumpCue = (direction: -1 | 1) => {
    if (captions.length === 0) return;
    if (direction > 0) {
      const next = captions.find((c) => c.start > currentTime + 0.08);
      requestSeek(next ? next.start + 0.01 : captions[0]!.start + 0.01);
    } else {
      const prevList = captions.filter((c) => c.start < currentTime - 0.15);
      const prev = prevList[prevList.length - 1];
      requestSeek(prev ? prev.start + 0.01 : 0);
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
      // Ignore fullscreen denial
    }
  };

  const stageAspect =
    frameAspect === "9:16"
      ? 9 / 16
      : frameAspect === "16:9"
        ? 16 / 9
        : frameAspect === "1:1"
          ? 1
          : video.width / Math.max(1, video.height);

  // Measure available container so 9:16 scales all the way up to full stage height
  let fittedStageStyle: React.CSSProperties;
  if (isFullscreen) {
    fittedStageStyle = { width: "100%", height: "100%" };
  } else if (containerBounds.w > 0 && containerBounds.h > 0) {
    if (containerBounds.w / containerBounds.h > stageAspect) {
      const h = containerBounds.h;
      const w = Math.max(140, Math.floor(h * stageAspect));
      fittedStageStyle = { width: `${w}px`, height: `${h}px` };
    } else {
      const w = containerBounds.w;
      const h = Math.max(140, Math.floor(w / stageAspect));
      fittedStageStyle = { width: `${w}px`, height: `${h}px` };
    }
  } else {
    fittedStageStyle = {
      aspectRatio: `${stageAspect}`,
      width: stageAspect < 1 ? "auto" : "100%",
      height: stageAspect < 1 ? "100%" : "auto",
      maxHeight: "100%",
      maxWidth: "100%",
    };
  }

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2.5">
      {/* Main Cinema Canvas Frame */}
      <div
        ref={stageContainerRef}
        className={`relative flex min-h-[360px] flex-1 items-center justify-center overflow-hidden rounded-2xl border p-3 lg:min-h-0 ${
          isDark
            ? "border-white/[0.08] bg-[#07090c]"
            : "border-black/[0.08] bg-[#0b0d12] shadow-sm"
        }`}
      >
        <div
          ref={stageRef}
          onClick={togglePlay}
          data-testid="video-stage"
          className="relative flex cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-white/10"
          style={fittedStageStyle}
        >
          <div
            className="relative h-full w-full"
            style={{
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${
                transform.scale / 100
              }) rotate(${transform.rotate}deg)`,
              opacity: transform.opacity / 100,
              transition: "transform 80ms linear",
            }}
          >
            <video
              ref={videoRef}
              key={video.objectUrl}
              src={video.objectUrl}
              muted={isMuted}
              playsInline
              preload="auto"
              data-testid="video-player"
              className="h-full w-full bg-black object-contain"
            />
            <canvas
              ref={canvasRef}
              data-testid="caption-canvas"
              className="pointer-events-none absolute z-10"
            />
          </div>

          {showSafeZone && (
            <div
              aria-hidden="true"
              data-testid="safe-zone-overlay"
              className="pointer-events-none absolute inset-0 z-20"
            >
              <div className="absolute inset-x-3 top-4 bottom-12 rounded-lg border border-dashed border-sky-400/55" />
              <span className="absolute top-5 left-4 rounded bg-black/65 px-1.5 py-0.5 text-[9px] font-medium text-sky-300">
                Safe Caption Area
              </span>
            </div>
          )}

          {isFullscreen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void toggleFullscreen();
              }}
              data-testid="exit-fullscreen-button"
              className="absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-black"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Exit Fullscreen
            </button>
          )}
        </div>
      </div>

      {/* Unified Transport Dock */}
      <div
        className={`flex h-12 shrink-0 items-center justify-between gap-2 rounded-2xl border px-4 text-xs ${
          isDark
            ? "border-white/[0.08] bg-[#11141a] text-zinc-300"
            : "border-black/[0.07] bg-white text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        }`}
      >
        <div className="flex items-center gap-1.5 font-mono text-[11.5px] tabular-nums">
          <span className={`font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>
            {formatClock(currentTime)}
          </span>
          <span className="opacity-40">/</span>
          <span className="opacity-65">{formatClock(video.duration)}</span>
        </div>

        {/* Center Transport Play/Step Cluster */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => jumpCue(-1)}
            disabled={captions.length === 0}
            title="Previous caption"
            className={`rounded-lg p-1.5 transition-colors disabled:opacity-30 ${
              isDark
                ? "text-zinc-400 hover:bg-white/10 hover:text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <SkipBack className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0568fd] text-white shadow-[0_2px_10px_rgba(5,104,253,0.35)] transition-transform hover:scale-105"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={() => jumpCue(1)}
            disabled={captions.length === 0}
            title="Next caption"
            className={`rounded-lg p-1.5 transition-colors disabled:opacity-30 ${
              isDark
                ? "text-zinc-400 hover:bg-white/10 hover:text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <SkipForward className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Right Audio, Speed, Safe-Zone & Fullscreen Pills */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cyclePlaybackSpeed}
            data-testid="playback-speed-button"
            title="Cycle playback speed"
            aria-label={`Playback speed ${playbackSpeed}x`}
            className={`inline-flex h-8 min-w-[42px] items-center justify-center rounded-xl border px-2 font-mono text-[11px] font-semibold transition-colors ${
              playbackSpeed !== 1
                ? "border-[#0568fd]/40 bg-[#0568fd]/10 text-[#0568fd]"
                : isDark
                  ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                  : "border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {playbackSpeed}x
          </button>

          <button
            type="button"
            onClick={() => setShowSafeZone((s) => !s)}
            data-testid="safe-zone-toggle"
            title="Toggle social caption safe-zone guide"
            aria-label="Toggle safe-zone overlay"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
              showSafeZone
                ? "border-[#0568fd]/40 bg-[#0568fd]/10 text-[#0568fd]"
                : isDark
                  ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                  : "border-slate-200/80 bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            data-testid="sound-toggle-button"
            title={isMuted ? "Unmute video" : "Mute video"}
            aria-label={isMuted ? "Turn sound on" : "Turn sound off"}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[11.5px] font-medium transition-colors ${
              isMuted
                ? "border-red-500/30 bg-red-500/10 text-red-500"
                : isDark
                  ? "border-white/[0.08] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]"
                  : "border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#0568fd]" strokeWidth={1.75} />
                <span className="hidden sm:inline">Audio</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            data-testid="fullscreen-button"
            title="Expand preview"
            aria-label="Expand preview"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
              isDark
                ? "border-white/[0.08] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]"
                : "border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
