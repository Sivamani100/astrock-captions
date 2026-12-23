"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Captions, Film, Maximize2, Minus, Plus, Volume2 } from "lucide-react";
import { extractWaveformPeaks } from "@/engine/silenceDetect";
import { findActiveCaption } from "@/engine/groupCaptions";
import { useCaptionStore } from "@/store/captionStore";

function formatRulerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatPreciseClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = (safe % 60).toFixed(1).padStart(4, "0");
  return `${String(mins).padStart(2, "0")}:${secs}`;
}

export function NleTimelineBar({
  currentTime,
  onPosterCaptured,
  isDark = true,
}: {
  currentTime: number;
  onPosterCaptured?: (dataUrl: string) => void;
  isDark?: boolean;
}) {
  const video = useCaptionStore((s) => s.video);
  const captions = useCaptionStore((s) => s.captions);
  const wavBuffer = useCaptionStore((s) => s.wavBuffer);
  const requestSeek = useCaptionStore((s) => s.requestSeek);

  const [zoom, setZoom] = useState(1);
  const [frames, setFrames] = useState<string[]>([]);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [tracksPixelWidth, setTracksPixelWidth] = useState(960);

  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement>(null);
  const posterSentRef = useRef<string | null>(null);

  const duration = Math.max(0.1, video?.duration ?? 1);
  const activeCaption = findActiveCaption(captions, currentTime);
  const playheadPct = Math.max(0, Math.min(100, (currentTime / duration) * 100));

  const waveformPeaks = useMemo(() => {
    if (!wavBuffer) return new Array<number>(360).fill(0.16);
    const extracted = extractWaveformPeaks(wavBuffer, 360);
    return extracted.length > 0 ? extracted : new Array<number>(360).fill(0.16);
  }, [wavBuffer]);

  // Measure live tracks width for responsive canvas waveform + clean cue truncation
  useEffect(() => {
    const el = tracksRef.current;
    if (!el) return;
    const syncW = () => {
      const w = el.clientWidth;
      if (w > 0) setTracksPixelWidth(w);
    };
    syncW();
    const ro = new ResizeObserver(syncW);
    ro.observe(el);
    return () => ro.disconnect();
  }, [zoom, duration]);

  // Draw crisp high-DPI CapCut-style symmetric hairline waveform canvas
  useEffect(() => {
    const canvas = waveformCanvasRef.current;
    if (!canvas) return;
    const width = Math.max(120, tracksPixelWidth);
    const height = 28;
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const barWidth = 1.5;
    const pitch = 3; // crisp 1.5px bar + 1.5px clean spacing
    const totalBars = Math.max(1, Math.floor(width / pitch));
    const midY = height / 2;
    const maxAmpH = height - 6;

    const playedColor = isDark ? "#38bdf8" : "#0568fd";
    const unplayedColor = isDark
      ? "rgba(148, 163, 184, 0.34)"
      : "rgba(15, 23, 42, 0.22)";

    for (let i = 0; i < totalBars; i++) {
      const ratio = i / totalBars;
      const peakIdx = Math.min(
        waveformPeaks.length - 1,
        Math.floor(ratio * waveformPeaks.length)
      );
      const amp = waveformPeaks[peakIdx] ?? 0.14;
      const barH = Math.max(2.5, amp * maxAmpH);
      const x = i * pitch;
      const y = midY - barH / 2;

      ctx.fillStyle = ratio * 100 <= playheadPct ? playedColor : unplayedColor;
      ctx.fillRect(x, y, barWidth, barH);
    }
  }, [waveformPeaks, tracksPixelWidth, playheadPct, isDark]);

  // Extract dense contiguous filmstrip thumbnails + video poster frame
  useEffect(() => {
    if (!video?.objectUrl || video.duration <= 0) {
      setFrames([]);
      return;
    }

    let cancelled = false;
    const probeVideo = document.createElement("video");
    probeVideo.src = video.objectUrl;
    probeVideo.muted = true;
    probeVideo.playsInline = true;
    probeVideo.preload = "auto";

    const captureFrames = async () => {
      try {
        await new Promise<void>((resolve, reject) => {
          probeVideo.onloadeddata = () => resolve();
          probeVideo.onerror = () => reject(new Error("frame_load_failed"));
          setTimeout(() => resolve(), 2500);
        });
        if (cancelled) return;

        const w = probeVideo.videoWidth || 160;
        const h = probeVideo.videoHeight || 90;
        const targetW = 120;
        const targetH = Math.max(44, Math.round((targetW * h) / w));

        const offscreen = document.createElement("canvas");
        offscreen.width = targetW;
        offscreen.height = targetH;
        const ctx = offscreen.getContext("2d");
        if (!ctx) return;

        const count = 12;
        const captured: string[] = [];
        for (let i = 0; i < count; i++) {
          if (cancelled) return;
          const t = Math.min(
            Math.max(0.05, (i / count) * video.duration),
            Math.max(0.05, video.duration - 0.08)
          );
          probeVideo.currentTime = t;
          await new Promise<void>((resolve) => {
            const onSeeked = () => {
              probeVideo.removeEventListener("seeked", onSeeked);
              resolve();
            };
            probeVideo.addEventListener("seeked", onSeeked);
            setTimeout(resolve, 420);
          });
          ctx.drawImage(probeVideo, 0, 0, targetW, targetH);
          const jpg = offscreen.toDataURL("image/jpeg", 0.65);
          captured.push(jpg);

          if (i === 0 && posterSentRef.current !== video.objectUrl) {
            posterSentRef.current = video.objectUrl;
            onPosterCaptured?.(jpg);
          }
        }
        if (!cancelled) setFrames(captured);
      } catch {
        // Fallback smoothly
      } finally {
        probeVideo.removeAttribute("src");
        probeVideo.load();
      }
    };

    void captureFrames();
    return () => {
      cancelled = true;
    };
  }, [video?.objectUrl, video?.duration, onPosterCaptured]);

  const seekToPointerX = (clientX: number) => {
    const el = tracksRef.current;
    if (!el || !video) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const t = (x / rect.width) * duration;
    requestSeek(Math.max(0, Math.min(duration - 0.01, t)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    seekToPointerX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    seekToPointerX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsScrubbing(false);
  };

  // Compute crisp CapCut-style major + minor ruler marks based on zoom and duration
  const effectiveDurationSpan = duration / zoom;
  const majorStepSec =
    effectiveDurationSpan <= 8
      ? 1
      : effectiveDurationSpan <= 20
        ? 2
        : effectiveDurationSpan <= 50
          ? 5
          : effectiveDurationSpan <= 140
            ? 10
            : 30;

  const majorTicks: number[] = [];
  for (let t = 0; t <= duration + 0.001; t += majorStepSec) {
    majorTicks.push(Math.min(duration, t));
  }

  return (
    <section
      aria-label="Multitrack Timeline"
      data-testid="nle-timeline"
      className={`flex flex-col overflow-hidden rounded-2xl border ${
        isDark
          ? "border-white/10 bg-[#0d0f11] text-zinc-200"
          : "border-black/10 bg-[#f3f2ed] text-[#0b0b0b]"
      }`}
    >
      {/* Pro Minimal Timeline Toolbar */}
      <div
        className={`flex items-center justify-between gap-3 border-b px-3.5 py-1.5 text-[11px] ${
          isDark ? "border-white/10" : "border-black/10"
        }`}
      >
        <div className="flex items-center gap-2.5 font-mono">
          <span className="font-semibold text-[#0568fd]">
            {formatPreciseClock(currentTime)}
          </span>
          <span className="opacity-45">/</span>
          <span className="opacity-65">{formatPreciseClock(duration)}</span>
          <span
            className={`hidden rounded px-1.5 py-0.5 text-[10px] sm:inline ${
              isDark ? "bg-white/[0.06] text-zinc-400" : "bg-black/[0.05] text-black/60"
            }`}
          >
            {captions.length} cues
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom(1)}
            title="Fit entire video to screen"
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
              zoom === 1
                ? "border-[#0568fd]/40 bg-[#dfeaff] text-[#0568fd]"
                : isDark
                  ? "border-white/10 opacity-75 hover:opacity-100"
                  : "border-black/10 bg-white opacity-75 hover:opacity-100"
            }`}
          >
            <Maximize2 className="h-2.5 w-2.5" />
            Fit
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
            aria-label="Zoom out timeline"
            className="rounded p-1 opacity-65 hover:bg-black/5 hover:opacity-100"
          >
            <Minus className="h-3 w-3" />
          </button>

          <input
            type="range"
            min={1}
            max={4}
            step={0.25}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Timeline horizontal zoom"
            className="w-20 accent-[#0568fd]"
          />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(4, Number((z + 0.5).toFixed(2))))}
            aria-label="Zoom in timeline"
            className="rounded p-1 opacity-65 hover:bg-black/5 hover:opacity-100"
          >
            <Plus className="h-3 w-3" />
          </button>
          <span className="w-7 text-right font-mono text-[10px] opacity-65">
            {zoom}×
          </span>
        </div>
      </div>

      {/* Horizontal Tracks Container with Sticky Left Header */}
      <div
        ref={scrollWrapRef}
        className={`studio-scroll flex overflow-x-auto ${isDark ? "studio-scroll-dark" : ""}`}
      >
        {/* Sticky Left Track Labels Column */}
        <div
          className={`sticky left-0 z-30 flex w-9 shrink-0 flex-col gap-1 border-r px-1.5 pb-2 pt-[22px] ${
            isDark
              ? "border-white/10 bg-[#0d0f11]"
              : "border-black/8 bg-[#f3f2ed]"
          }`}
        >
          <div
            className={`flex h-8 items-center justify-center rounded ${
              isDark ? "bg-white/[0.04] text-zinc-400" : "bg-white/80 text-black/55"
            }`}
            title="Video Track (V1)"
          >
            <Film className="h-3.5 w-3.5" strokeWidth={1.75} />
          </div>
          <div
            className={`flex h-6 items-center justify-center rounded ${
              isDark ? "bg-white/[0.04] text-sky-400" : "bg-white/80 text-[#0568fd]"
            }`}
            title="Captions Track (T)"
          >
            <Captions className="h-3.5 w-3.5" strokeWidth={1.75} />
          </div>
          <div
            className={`flex h-7 items-center justify-center rounded ${
              isDark ? "bg-white/[0.04] text-sky-400" : "bg-white/80 text-[#0568fd]"
            }`}
            title="Audio Waveform (A1)"
          >
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </div>
        </div>

        {/* Interactive Scrubbing Tracks Canvas */}
        <div className="min-w-0 flex-1 px-2.5 pb-2 pt-1">
          <div
            ref={tracksRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative touch-none cursor-ew-resize select-none"
            style={{ width: `${Math.round(zoom * 100)}%`, minWidth: "100%" }}
          >
            {/* Pro Playhead Cursor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 z-20 -ml-[0.75px] w-[1.5px] bg-[#0568fd] shadow-[0_0_8px_rgba(5,104,253,0.45)]"
              style={{ left: `${playheadPct}%` }}
            >
              <svg
                viewBox="0 0 12 12"
                className="-ml-[5.25px] -mt-0.5 h-3 w-3 text-[#0568fd]"
                fill="currentColor"
              >
                <path d="M1 1.5A1.5 1.5 0 0 1 2.5 0h7A1.5 1.5 0 0 1 11 1.5v4.38a1.5 1.5 0 0 1-.44 1.06L6 11.5 1.44 6.94A1.5 1.5 0 0 1 1 5.88V1.5Z" />
              </svg>
            </div>

            {/* Precision Tick-Mark Time Ruler */}
            <div
              className={`relative mb-1 h-4 border-b font-mono text-[9.5px] ${
                isDark ? "border-white/10 text-zinc-400" : "border-black/10 text-black/50"
              }`}
            >
              {majorTicks.map((t, idx) => {
                const leftPct = Math.min(98, (t / duration) * 100);
                const isLast = idx === majorTicks.length - 1;
                return (
                  <div
                    key={`${t}-${idx}`}
                    style={{ left: `${leftPct}%` }}
                    className={`absolute bottom-0 flex flex-col items-start ${
                      isLast && leftPct > 92 ? "-translate-x-full items-end" : ""
                    }`}
                  >
                    <span className="mb-0.5 leading-none">{formatRulerClock(t)}</span>
                    <span
                      className={`h-1.5 w-px ${
                        isDark ? "bg-white/25" : "bg-black/25"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-1">
              {/* V1 Seamless Video Filmstrip Clip */}
              <div className="grid h-8 grid-cols-12 overflow-hidden rounded-[6px] bg-zinc-950 ring-1 ring-inset ring-black/15">
                {frames.length > 0
                  ? frames.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt=""
                        draggable={false}
                        className="h-full w-full object-cover object-center"
                      />
                    ))
                  : Array.from({ length: 12 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-full border-r border-white/[0.04] bg-zinc-900 last:border-r-0"
                      />
                    ))}
              </div>

              {/* T Captions Track (Sleek Structured Blocks) */}
              <div
                className={`relative h-6 overflow-hidden rounded-[6px] ${
                  isDark ? "bg-white/[0.03]" : "bg-black/[0.04]"
                }`}
              >
                {captions.map((cap) => {
                  const leftPct = Math.max(0, (cap.start / duration) * 100);
                  const rawWidthPct = Math.max(
                    0.8,
                    ((cap.end - cap.start) / duration) * 100
                  );
                  const estPx = (rawWidthPct / 100) * tracksPixelWidth;
                  const showText = estPx >= 30;
                  const isActive = activeCaption?.id === cap.id;
                  const label = cap.words.map((w) => w.text).join(" ");

                  return (
                    <button
                      key={cap.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        requestSeek(Math.min(duration, cap.start + 0.01));
                      }}
                      style={{ left: `${leftPct}%`, width: `${rawWidthPct}%` }}
                      title={label}
                      className={`absolute top-0.5 bottom-0.5 overflow-hidden rounded-[4px] border-t-2 text-left text-[10px] font-medium transition-colors ${
                        showText ? "px-1.5" : "px-0"
                      } ${
                        isActive
                          ? "border-t-[#ffffff] bg-[#0568fd] text-white shadow-sm"
                          : isDark
                            ? "border-t-sky-400/70 bg-[#1a2232] text-zinc-200 ring-1 ring-inset ring-white/10 hover:bg-[#232f45]"
                            : "border-t-[#0568fd] bg-white text-[#0b0b0b] ring-1 ring-inset ring-black/10 hover:bg-[#dfeaff]"
                      }`}
                    >
                      {showText ? <span className="block truncate">{label}</span> : null}
                    </button>
                  );
                })}
              </div>

              {/* A1 High-DPI Canvas Audio Waveform */}
              <div
                className={`relative flex h-7 items-center overflow-hidden rounded-[6px] px-0.5 ${
                  isDark
                    ? "bg-[#11151c] ring-1 ring-inset ring-white/[0.06]"
                    : "bg-white ring-1 ring-inset ring-black/[0.08]"
                }`}
              >
                <canvas
                  ref={waveformCanvasRef}
                  data-testid="timeline-waveform-canvas"
                  className="block h-7 w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
