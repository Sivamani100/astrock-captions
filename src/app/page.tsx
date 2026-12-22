"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CaptionEditor } from "@/components/CaptionEditor";
import { ChunkList } from "@/components/ChunkList";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { StyleControls } from "@/components/StyleControls";
import { UploadZone } from "@/components/UploadZone";
import { VideoPreview } from "@/components/VideoPreview";
import { LANGUAGE_OPTIONS, MODE_OPTIONS } from "@/config/limits";
import { useCaptionStore } from "@/store/captionStore";
import type { LanguageCode, TranscriptionMode } from "@/types/caption";

export default function HomePage() {
  const video = useCaptionStore((s) => s.video);
  const languageCode = useCaptionStore((s) => s.languageCode);
  const mode = useCaptionStore((s) => s.mode);
  const mockModeServer = useCaptionStore((s) => s.mockModeServer);
  const stage = useCaptionStore((s) => s.stage);

  const checkServerConfig = useCaptionStore((s) => s.checkServerConfig);
  const setLanguageCode = useCaptionStore((s) => s.setLanguageCode);
  const setMode = useCaptionStore((s) => s.setMode);
  const loadVideo = useCaptionStore((s) => s.loadVideo);
  const resetAll = useCaptionStore((s) => s.resetAll);

  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    void checkServerConfig();
  }, [checkServerConfig]);

  const isBusy =
    stage === "validating" ||
    stage === "extracting" ||
    stage === "chunking" ||
    stage === "transcribing" ||
    stage === "grouping";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
              Video Caption Engine
            </h1>
            <p className="text-xs text-zinc-400">
              Client-side audio extraction · Word-timed captions · Sarvam Saaras v4
            </p>
          </div>
          {mockModeServer && (
            <span
              data-testid="header-mock-badge"
              className="rounded border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold tracking-wide text-amber-300"
            >
              MOCK MODE
            </span>
          )}
        </div>

        {video && (
          <button
            type="button"
            onClick={resetAll}
            data-testid="clear-video-button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New upload
          </button>
        )}
      </header>

      {!video ? (
        <div className="flex flex-1 items-center justify-center py-4">
          <UploadZone />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            <VideoPreview
              video={video}
              onReplaceFile={(file) => {
                setCurrentTime(0);
                void loadVideo(file);
              }}
              onTimeUpdate={setCurrentTime}
            />
            <ProcessingStatus />
            <ChunkList />
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 text-xs">
              <label htmlFor="workspace-language" className="flex flex-col gap-1">
                <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                  Language
                </span>
                <select
                  id="workspace-language"
                  name="workspaceLanguage"
                  disabled={isBusy}
                  value={languageCode}
                  onChange={(e) => setLanguageCode(e.target.value as LanguageCode)}
                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 disabled:opacity-50"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label htmlFor="workspace-mode" className="flex flex-col gap-1">
                <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                  Script Mode
                </span>
                <select
                  id="workspace-mode"
                  name="workspaceMode"
                  disabled={isBusy}
                  value={mode}
                  onChange={(e) => setMode(e.target.value as TranscriptionMode)}
                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 disabled:opacity-50"
                >
                  {MODE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.value})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <StyleControls />
            <CaptionEditor currentTime={currentTime} />
          </div>
        </div>
      )}
    </main>
  );
}
