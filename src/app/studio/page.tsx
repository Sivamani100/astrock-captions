"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FolderKanban, RotateCcw } from "lucide-react";
import { CaptionEditor } from "@/components/CaptionEditor";
import { ChunkList } from "@/components/ChunkList";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { StyleControls } from "@/components/StyleControls";
import { UploadZone } from "@/components/UploadZone";
import { VideoPreview } from "@/components/VideoPreview";
import { LANGUAGE_OPTIONS, MODE_OPTIONS } from "@/config/limits";
import { captionsToSrt } from "@/engine/srt";
import { captionsToVtt } from "@/engine/vtt";
import { useCaptionStore } from "@/store/captionStore";
import { useProjectsStore, type SavedProjectDraft } from "@/store/projectsStore";
import type { LanguageCode, TranscriptionMode } from "@/types/caption";

export default function StudioPage() {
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

  const getDraftById = useProjectsStore((s) => s.getDraftById);

  const [currentTime, setCurrentTime] = useState(0);
  const [loadedDraft, setLoadedDraft] = useState<SavedProjectDraft | null>(null);

  useEffect(() => {
    void checkServerConfig();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const draftId = params.get("draft");
      if (draftId) {
        const draft = getDraftById(draftId);
        if (draft) {
          setLoadedDraft(draft);
        }
      }
    }
  }, [checkServerConfig, getDraftById]);

  const isBusy =
    stage === "validating" ||
    stage === "extracting" ||
    stage === "chunking" ||
    stage === "transcribing" ||
    stage === "grouping";

  return (
    <div className="studio-shell min-h-screen bg-zinc-950 text-zinc-100">
      <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              data-testid="back-home-link"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <Link
              href="/app"
              data-testid="studio-projects-link"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              Projects
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
                Video Caption Studio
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

        {loadedDraft && !video && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
            <div>
              <strong>Saved draft:</strong> {loadedDraft.name} (
              {loadedDraft.captions.length} captions ·{" "}
              {loadedDraft.languageCode}). Browser drafts store caption text &amp;
              timings only; drop the matching video below to re-sync preview.
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const srt = captionsToSrt(loadedDraft.captions);
                  const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${loadedDraft.name.replace(/\.[^.]+$/, "")}.srt`;
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
                className="rounded-md bg-amber-300 px-2.5 py-1 font-semibold text-zinc-950 hover:bg-amber-200"
              >
                Export SRT
              </button>
              <button
                type="button"
                onClick={() => {
                  const vtt = captionsToVtt(loadedDraft.captions);
                  const blob = new Blob([vtt], { type: "text/vtt;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${loadedDraft.name.replace(/\.[^.]+$/, "")}.vtt`;
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
                className="rounded-md border border-amber-300/40 px-2.5 py-1 font-semibold text-amber-100 hover:bg-amber-400/20"
              >
                Export VTT
              </button>
            </div>
          </div>
        )}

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
    </div>
  );
}
