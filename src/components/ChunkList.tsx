"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Volume2 } from "lucide-react";
import { useCaptionStore } from "@/store/captionStore";

export function ChunkList() {
  const chunks = useCaptionStore((s) => s.chunks);
  const audioOffsetSeconds = useCaptionStore((s) => s.audioOffsetSeconds);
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
      className="rounded-xl border border-zinc-800 bg-zinc-900/60"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        data-testid="toggle-chunks-button"
        className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-zinc-300 hover:text-zinc-100"
      >
        <span className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-amber-400" />
          Audio Chunks ({chunks.length})
          {Math.abs(audioOffsetSeconds) > 0.01 && (
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] text-zinc-400">
              Audio offset: {audioOffsetSeconds > 0 ? "+" : ""}
              {audioOffsetSeconds.toFixed(3)}s aligned
            </span>
          )}
        </span>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-zinc-500" />
        ) : (
          <ChevronRight className="h-4 w-4 text-zinc-500" />
        )}
      </button>

      {expanded && (
        <div className="flex max-h-72 flex-col gap-2 overflow-y-auto border-t border-zinc-800 p-3">
          {chunks.map((chunk, idx) => (
            <div
              key={`${chunk.index}_${chunk.offset}`}
              data-testid={`chunk-item-${chunk.index}`}
              className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zinc-300">
                <span className="font-semibold text-zinc-100">
                  Chunk #{chunk.index + 1}
                </span>
                <span>Offset: {chunk.offset.toFixed(3)}s</span>
                <span>Duration: {chunk.duration.toFixed(3)}s</span>
                {chunk.rmsDb !== undefined && (
                  <span className="text-zinc-500">Split RMS: {chunk.rmsDb} dBFS</span>
                )}
                {chunk.silentFallback && (
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                    Loud-cut fallback
                  </span>
                )}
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
