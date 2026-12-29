"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Volume2 } from "lucide-react";
import { formatDuration } from "@/engine/validate";
import { useCaptionStore } from "@/store/captionStore";

export function ChunkList({ isDark = false }: { isDark?: boolean } = {}) {
  const chunks = useCaptionStore((s) => s.chunks);
  const [expanded, setExpanded] = useState(false);

  const chunkUrls = useMemo(() => {
    return chunks.map((chunk) => URL.createObjectURL(chunk.wav));
  }, [chunks]);

  useEffect(() => {
    return () => {
      for (const url of chunkUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [chunkUrls]);

  if (chunks.length === 0) return null;

  return (
    <div
      data-testid="chunk-list"
      className={`rounded-xl border ${
        isDark
          ? "border-white/12 bg-zinc-900/60"
          : "border-black/10 bg-white"
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        data-testid="toggle-chunks-button"
        className={`flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium ${
          isDark
            ? "text-zinc-300 hover:text-zinc-100"
            : "text-[#0b0b0b] hover:opacity-80"
        }`}
      >
        <span className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-[#0568fd]" />
          Audio Segments ({chunks.length})
        </span>
        {expanded ? (
          <ChevronDown className="h-4 w-4 opacity-50" />
        ) : (
          <ChevronRight className="h-4 w-4 opacity-50" />
        )}
      </button>

      {expanded && (
        <div
          className={`studio-scroll flex max-h-60 flex-col gap-2 overflow-y-auto border-t p-2.5 ${
            isDark ? "studio-scroll-dark border-zinc-800" : "border-black/10"
          }`}
        >
          {chunks.map((chunk, idx) => (
            <div
              key={`${chunk.index}_${chunk.offset}`}
              data-testid={`chunk-item-${chunk.index}`}
              className={`flex flex-col gap-2 rounded-lg border p-3 text-xs sm:flex-row sm:items-center sm:justify-between ${
                isDark
                  ? "border-zinc-800 bg-zinc-950/70"
                  : "border-black/10 bg-white"
              }`}
            >
              <div
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${
                  isDark ? "text-zinc-300" : "text-black/75"
                }`}
              >
                <span className={`font-semibold ${isDark ? "text-zinc-100" : "text-[#0b0b0b]"}`}>
                  Part {chunk.index + 1}
                </span>
                <span className="opacity-70">{formatDuration(chunk.duration)}</span>
              </div>
              <audio
                controls
                preload="none"
                src={chunkUrls[idx]}
                data-testid={`chunk-audio-${chunk.index}`}
                className="h-8 w-full sm:w-56"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
