"use client";

import React, { useEffect, useState } from "react";
import { Download, Play, Sparkles, Volume2 } from "lucide-react";

const DEMO_WORDS = [
  { text: "Ee", activeAt: 0 },
  { text: "video", activeAt: 1 },
  { text: "lo", activeAt: 2 },
  { text: "Telugu", activeAt: 3 },
  { text: "sync", activeAt: 4 },
] as const;

export function StudioShowcaseFrame() {
  const [activeIdx, setActiveIdx] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % DEMO_WORDS.length);
    }, 680);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mx-auto mt-12 -mb-1.5 w-full max-w-[76rem] rounded-t-[14px] bg-[#151517] p-1.5 pb-0 shadow-frame sm:mt-16 sm:-mb-3 sm:rounded-t-[22px] sm:p-3 sm:pb-0">
      <div className="overflow-hidden rounded-t-[10px] border border-white/10 bg-[#0b0b0e] text-left text-zinc-100 sm:rounded-t-[14px]">
        {/* Top Editor Toolbar */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#121216] px-3 py-2 text-[11px] sm:px-4 sm:py-2.5 sm:text-xs">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="ml-2 hidden text-zinc-400 sm:inline">
              KapnCut Studio
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2 font-medium text-zinc-300">
            <span className="truncate">
              reel_telugu_en.mp4
            </span>
            <span className="hidden shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300 sm:inline">
              16 kHz PCM
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="hidden rounded-md bg-white/10 px-2 py-1 text-[11px] text-zinc-300 sm:inline-flex">
              saaras:v4
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-[#0568fd] px-2.5 py-1 text-[11px] font-medium text-white">
              <Download className="h-3 w-3 shrink-0" />
              Export SRT
            </span>
          </div>
        </div>

        {/* Workspace 3-Column Preview */}
        <div className="grid gap-3 p-3 sm:p-4 lg:grid-cols-[200px_minmax(0,1fr)_250px]">
          {/* Left Panel: Chunks + Style */}
          <div className="hidden flex-col gap-2.5 rounded-xl border border-white/10 bg-[#131317] p-3 lg:flex">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-400">
              <span className="flex items-center gap-1.5 text-zinc-200">
                <Volume2 className="h-3.5 w-3.5 text-[#3b82f6]" />
                Audio Chunks
              </span>
              <span>2 clips</span>
            </div>

            <div className="grid gap-1.5 text-[10px]">
              <div className="rounded-lg border border-white/10 bg-black/40 p-2">
                <div className="flex justify-between text-zinc-200">
                  <span>Chunk #1</span>
                  <span className="text-zinc-400">24.12s</span>
                </div>
                <div className="mt-1.5 flex h-3 items-end gap-0.5">
                  {[4, 8, 11, 6, 9, 12, 7, 10, 5, 11, 8, 4].map((h, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-sm bg-[#0568fd]/80"
                      style={{ height: `${h}px` }}
                    />
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-2">
                <div className="flex justify-between text-zinc-200">
                  <span>Chunk #2</span>
                  <span className="text-zinc-400">21.48s</span>
                </div>
                <div className="mt-1.5 flex h-3 items-end gap-0.5">
                  {[5, 9, 7, 12, 8, 6, 10, 9, 5, 8, 6, 3].map((h, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-sm bg-amber-400/80"
                      style={{ height: `${h}px` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-auto border-t border-white/10 pt-2.5">
              <div className="text-[11px] font-medium text-zinc-300">
                Style Preset
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1 text-[10px]">
                <span className="rounded-md border border-white/10 bg-black/30 py-1 text-center text-zinc-400">
                  Clean
                </span>
                <span className="rounded-md border border-amber-400/70 bg-amber-400/15 py-1 text-center font-semibold text-amber-300">
                  Highlight
                </span>
                <span className="rounded-md border border-white/10 bg-black/30 py-1 text-center text-zinc-400">
                  Pop
                </span>
              </div>
            </div>
          </div>

          {/* Center Panel: Video + Synced Canvas Caption */}
          <div className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-[#131317] p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
              <span>Preview</span>
              <span className="truncate font-mono text-[10px] text-zinc-500">
                1080×1920 · rVFC sync
              </span>
            </div>

            <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#070709]">
              <img
                src="/asserts/hero-wave.jpg"
                alt="Video preview backdrop with word-timed caption overlay"
                className="h-full w-full object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />

              {/* Center subtle play indicator */}
              <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Live Sync
              </div>

              {/* Synced Caption Overlay */}
              <div className="absolute inset-x-4 bottom-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
                {DEMO_WORDS.map((w, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <span
                      key={w.text}
                      className={`text-lg font-extrabold tracking-tight transition-all duration-150 sm:text-2xl ${
                        isActive
                          ? "scale-110 text-[#facc15] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                          : "text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                      }`}
                    >
                      {w.text}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Playback Scrub Bar */}
            <div className="flex items-center gap-2.5 px-1 text-[10px] text-zinc-400">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-white/10 text-white">
                <Play className="h-3 w-3 fill-current" />
              </span>
              <span className="font-mono">00:01.42</span>
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[38%] rounded-full bg-[#0568fd]" />
              </div>
              <span className="font-mono">00:45.60</span>
            </div>
          </div>

          {/* Right Panel: Caption Editor Rows */}
          <div className="hidden flex-col gap-2 rounded-xl border border-white/10 bg-[#131317] p-3 md:flex">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-zinc-200">Captions (12)</span>
              <span className="text-[10px] text-zinc-500">Click to seek</span>
            </div>

            <div className="grid gap-1.5 text-[11px]">
              <div className="rounded-lg border border-amber-400/50 bg-amber-400/10 p-2">
                <div className="font-mono text-[10px] text-amber-300">
                  0:00.24 – 0:02.18
                </div>
                <div className="mt-1 flex flex-wrap gap-1 text-zinc-100">
                  {DEMO_WORDS.map((w, idx) => (
                    <span
                      key={w.text}
                      className={`rounded px-1.5 py-0.5 ${
                        idx === activeIdx
                          ? "bg-amber-400/25 text-amber-200"
                          : "bg-black/40"
                      }`}
                    >
                      {w.text}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/35 p-2">
                <div className="font-mono text-[10px] text-zinc-400">
                  0:02.45 – 0:04.80
                </div>
                <div className="mt-1 text-zinc-300">
                  canvas lo smooth ga kanipistundi.
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/35 p-2">
                <div className="font-mono text-[10px] text-zinc-400">
                  0:24.12 – 0:26.90
                </div>
                <div className="mt-1 text-zinc-300">
                  Word timing exact ga sync lo untundi.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Timeline Track Strip — compact on mobile, full timeline on desktop */}
        <div className="border-t border-white/10 bg-[#0f0f13] px-3 py-2 sm:px-4 sm:py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] sm:hidden">
            <div className="flex items-center gap-1.5 text-zinc-300">
              <span className="rounded bg-[#0568fd]/25 px-1.5 py-0.5 text-blue-200 ring-1 ring-[#0568fd]/50">
                Chunk #1 · 24.1s
              </span>
              <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-medium text-amber-200 ring-1 ring-amber-400/40">
                Highlight
              </span>
            </div>
            <span className="font-mono text-zinc-400">SRT + VTT Ready</span>
          </div>

          <div className="hidden gap-1.5 text-[10px] sm:grid">
            <div className="flex items-center gap-2">
              <span className="w-16 text-zinc-500">Captions</span>
              <div className="flex flex-1 gap-1.5">
                <span className="h-5 w-[28%] rounded-md bg-[#0568fd]/35 px-2 leading-5 text-blue-200 ring-1 ring-[#0568fd]/60">
                  Ee video lo Telugu sync
                </span>
                <span className="h-5 w-[34%] rounded-md bg-[#0568fd]/25 px-2 leading-5 text-blue-200/80 ring-1 ring-[#0568fd]/40">
                  canvas lo smooth ga kanipistundi.
                </span>
                <span className="h-5 flex-1 rounded-md bg-white/5 px-2 leading-5 text-zinc-400 ring-1 ring-white/10">
                  Word timing exact ga sync…
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 text-zinc-500">16 kHz WAV</span>
              <div className="flex flex-1 gap-1.5">
                <span className="h-4 w-[52%] rounded-md bg-emerald-500/25 px-2 leading-4 text-emerald-200 ring-1 ring-emerald-500/40">
                  Chunk #1 · Pause cut @ 24.120s
                </span>
                <span className="h-4 flex-1 rounded-md bg-amber-500/25 px-2 leading-4 text-amber-200 ring-1 ring-amber-500/40">
                  Chunk #2 · Offset +24.120s
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
